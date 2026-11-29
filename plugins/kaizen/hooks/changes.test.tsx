import { expect, test } from 'claude-code/testing'
import type { FoundElement } from 'claude-code/testing'

const PANE = {
  plugin: 'kaizen',
  component: 'Pane',
  requestId: 'kaizen',
  props: {
    title: 'kaizen',
    isFocused: true,
    bodyColumns: 80,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 40 },
    view: {},
  },
} as const

const RAN = { stderr: '', isStdoutTruncated: false, isStderrTruncated: false }
const ok = (stdout: string) => ({ value: { ...RAN, exitCode: 0, stdout } })
const failed = { value: { ...RAN, exitCode: 128, stdout: '' } }

// A fake git: `answers` maps the start of a command line to its output, or to undefined for a failure.
function git(on: (event: string, hook: (...args: any[]) => unknown) => void, answers: Record<string, string | undefined>) {
  on('process.run', (_: unknown, e: { argv: string[] }) => {
    const line = e.argv.join(' ')
    const key = Object.keys(answers).find(k => line.includes(k))
    if (key === undefined) return failed
    const out = answers[key]
    return out === undefined ? failed : ok(out)
  })
}

async function start($: any, on: any) {
  on('command.register', () => ({ value: { command: 'kaizen' } }))
  on('tool.register', () => ({ value: { tool: 'mcp__kaizen__show' } }))
  on('session.start', (_: unknown, e: { cwd: string }) => ({ cwd: e.cwd }))
  on('tool.call', () => ({ result: {} }))
  await $.session.start({ cwd: '/repo', surface: 'terminal', isInteractive: true })
}

async function changesTab($: any) {
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.press({ key: 'tab-changes' })
  return ui
}

test('edits and writes add their files, newest first', async ($, on) => {
  git(on as never, { 'rev-parse --show-toplevel': '/repo\n', 'status --porcelain': '', 'log --branches': '' })
  await start($, on)
  await $.tool.call({ tool: 'Edit', file_path: '/repo/a.ts', old_string: 'x', new_string: 'y' })
  await $.tool.call({ tool: 'Write', file_path: '/repo/b.ts', content: 'z' })
  const ui = await changesTab($)
  const files = (await ui.findAll({ type: 'Button' })).filter((b: FoundElement) => b.key?.startsWith('file-'))
  expect(files.map((b: FoundElement) => b.props.label)).toEqual(['a b.ts', 'b a.ts'])
  await ui.unmount()
})

test('a Bash call that changes a tracked file adds it', async ($, on) => {
  let status = ''
  on('process.run', (_, e) => {
    const line = e.argv.join(' ')
    if (line.includes('rev-parse --show-toplevel')) return ok('/repo\n')
    if (line.includes('status --porcelain')) return ok(status)
    if (line.includes('log --branches')) return ok('')
    return failed
  })
  await start($, on)
  status = ' M b.json\n'
  await $.tool.call({ tool: 'Bash', command: 'jq . b.json > t && mv t b.json' })
  const ui = await changesTab($)
  expect(await ui.find({ type: 'Button', key: 'file-0' })).toEqual(expect.objectContaining({}))
  expect((await ui.find({ type: 'Button', key: 'file-0' }))?.props.label).toBe('a b.json')
  await ui.unmount()
})

test('choosing a file draws its diff against the last commit', async ($, on) => {
  const diff = 'diff --git a/a.ts b/a.ts\n--- a/a.ts\n+++ b/a.ts\n@@ -1 +1 @@\n-x\n+y\n'
  git(on as never, {
    'rev-parse --show-toplevel': '/repo\n',
    'status --porcelain': '',
    'log --branches': '',
    'ls-files --error-unmatch': 'a.ts\n',
    'diff HEAD -- /repo/a.ts': diff,
  })
  await start($, on)
  await $.tool.call({ tool: 'Edit', file_path: '/repo/a.ts', old_string: 'x', new_string: 'y' })
  const ui = await changesTab($)
  await ui.press({ key: 'file-0' })
  const code = await ui.find({ type: 'Code' })
  expect(code?.props.format).toBe('diff')
  expect(code?.props.source).toContain('+y')
  await ui.unmount()
})

test('an untracked file draws as all added lines', async ($, on) => {
  git(on as never, { 'rev-parse --show-toplevel': '/repo\n', 'status --porcelain': '', 'log --branches': '' })
  on('fs.read', () => ({ value: 'one\ntwo\n' }))
  await start($, on)
  await $.tool.call({ tool: 'Write', file_path: '/repo/new.md', content: 'one\ntwo\n' })
  const ui = await changesTab($)
  await ui.press({ key: 'file-0' })
  expect((await ui.find({ type: 'Code' }))?.props.source).toContain('+one\n+two')
  await ui.unmount()
})

test('outside git the list stays and says diffs and commits need git', async ($, on) => {
  git(on as never, {})
  await start($, on)
  await $.tool.call({ tool: 'Write', file_path: '/tmp/notes.txt', content: 'n' })
  const ui = await changesTab($)
  expect((await ui.find({ type: 'Button', key: 'file-0' }))?.props.label).toBe('a /tmp/notes.txt')
  expect(await ui.find({ type: 'Text', text: /need a git repository/ })).toBeDefined()
  await ui.unmount()
})

test('commits made since the session started are listed, and choosing one draws its files', async ($, on) => {
  const show =
    'diff --git a/a.ts b/a.ts\n--- a/a.ts\n+++ b/a.ts\n@@ -1 +1 @@\n-x\n+y\n' +
    'diff --git a/b.ts b/b.ts\n--- a/b.ts\n+++ b/b.ts\n@@ -1 +1 @@\n-p\n+q\n'
  git(on as never, {
    'rev-parse --show-toplevel': '/repo\n',
    'status --porcelain': '',
    'log --branches': 'abc1234\tfix: second\ndef5678\tfeat: first\n',
    'show --format= abc1234': show,
  })
  await start($, on)
  const ui = await changesTab($)
  const commits = (await ui.findAll({ type: 'Button' })).filter((b: FoundElement) => b.key?.startsWith('commit-'))
  expect(commits.map((b: FoundElement) => b.props.label)).toEqual(['a abc1234 fix: second', 'b def5678 feat: first'])
  await ui.press({ key: 'commit-abc1234' })
  const codes = await ui.findAll({ type: 'Code' })
  expect(codes.map((c: FoundElement) => c.props.path)).toEqual(['a.ts', 'b.ts'])
  await ui.unmount()
})

test('an open pane redraws when the session changes a file', async ($, on) => {
  git(on as never, { 'rev-parse --show-toplevel': '/repo\n', 'status --porcelain': '', 'log --branches': '' })
  await start($, on)
  const ui = await changesTab($)
  await $.tool.call({ tool: 'Edit', file_path: '/repo/late.ts', old_string: 'x', new_string: 'y' })
  expect((await ui.find({ type: 'Button', key: 'file-0' }))?.props.label).toBe('a late.ts')
  await ui.unmount()
})

// The test runtime has setTimeout; the mod environment's types do not declare it.
const later = (globalThis as unknown as { setTimeout: (run: () => void, ms: number) => void }).setTimeout

test('a Bash call returns without waiting for git status', async ($, on) => {
  let calls = 0
  on('process.run', (_, e) => {
    const line = e.argv.join(' ')
    if (line.includes('rev-parse --show-toplevel')) return ok('/repo\n')
    if (line.includes('status --porcelain') && ++calls > 1) return new Promise(() => {})
    return ok('')
  })
  await start($, on)
  const ran = await Promise.race([
    $.tool.call({ tool: 'Bash', command: 'make' }),
    new Promise(resolve => later(() => resolve('blocked'), 500)),
  ])
  expect(ran).not.toBe('blocked')
})

test('commits are read from local branches only, not remotes', async ($, on) => {
  const logs: string[] = []
  on('process.run', (_, e) => {
    const line = e.argv.join(' ')
    if (line.includes(' log ')) logs.push(line)
    if (line.includes('rev-parse --show-toplevel')) return ok('/repo\n')
    return ok('')
  })
  await start($, on)
  const ui = await changesTab($)
  expect(logs.length).toBeGreaterThan(0)
  expect(logs.every(l => l.includes('--branches') && !l.includes('--all'))).toBe(true)
  await ui.unmount()
})

test('files then commits take letter keys in order, skipping h, o and r', async ($, on) => {
  git(on as never, {
    'rev-parse --show-toplevel': '/repo\n',
    'status --porcelain': '',
    'log --branches': 'abc1234\tfix: second\n',
  })
  await start($, on)
  await $.tool.call({ tool: 'Edit', file_path: '/repo/a.ts', old_string: 'x', new_string: 'y' })
  await $.tool.call({ tool: 'Write', file_path: '/repo/b.ts', content: 'z' })
  const ui = await changesTab($)
  const keys = (await ui.findAll({ type: 'Button' }))
    .filter((b: FoundElement) => /^(file|commit)-/.test(b.key ?? ''))
    .map((b: FoundElement) => b.props.hotkey)
  expect(keys).toEqual(['a', 'b', 'c'])
  await ui.unmount()
})

test('the 24th item has no key and keeps its plain label', async ($, on) => {
  git(on as never, { 'rev-parse --show-toplevel': '/repo\n', 'status --porcelain': '', 'log --branches': '' })
  await start($, on)
  for (let i = 24; i >= 1; i--) await $.tool.call({ tool: 'Write', file_path: `/repo/f${i}.ts`, content: '' })
  const ui = await changesTab($)
  const files = (await ui.findAll({ type: 'Button' })).filter((b: FoundElement) => b.key?.startsWith('file-'))
  expect(files.map((b: FoundElement) => b.props.hotkey).join('')).toBe('abcdefgijklmnpqstuvwxyz')
  expect(files[7]?.props.label).toBe('i f8.ts')
  expect(files[23]?.props.label).toBe('f24.ts')
  await ui.unmount()
})
