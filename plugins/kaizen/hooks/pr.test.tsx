import { expect, test } from 'claude-code/testing'
import type { FoundElement } from 'claude-code/testing'

import { GH_NO_PR, GH_SIGNED_OUT, NOT_INSTALLED, PR } from './cli-fixtures'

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

const RUN = { origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 120 } } as const
const RAN = { isStdoutTruncated: false, isStderrTruncated: false }
type Answer = string | readonly [number, string] | 'hang'

// A fake shell: the first key found in the command line answers it, with stdout or [exit code, stderr].
function cli(on: (event: string, hook: (...args: any[]) => unknown) => void, answers: Record<string, Answer>) {
  const calls: string[] = []
  on('process.run', (_: unknown, e: { argv: string[] }) => {
    const line = e.argv.join(' ')
    calls.push(line)
    const key = Object.keys(answers).find(k => line.includes(k))
    const out = key === undefined ? ([1, 'unexpected'] as const) : answers[key]!
    if (out === 'hang') return new Promise(() => {})
    if (typeof out === 'string') return { value: { ...RAN, exitCode: 0, stdout: out, stderr: '' } }
    return { value: { ...RAN, exitCode: out[0], stdout: '', stderr: out[1] } }
  })
  return calls
}

const REPO = {
  'rev-parse --show-toplevel': '/repo\n',
  'rev-parse --abbrev-ref HEAD': 'feat-pr\n',
  'status --porcelain': '',
}

async function start($: any, on: any) {
  on('command.register', () => ({ value: { command: 'kaizen' } }))
  on('tool.register', () => ({ value: { tool: 'mcp__kaizen__show' } }))
  on('session.start', (_: unknown, e: { cwd: string }) => ({ cwd: e.cwd }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  await $.session.start({ cwd: '/repo', surface: 'terminal', isInteractive: true })
}

// The test runtime has setTimeout; the mod environment's types do not declare it.
const later = (globalThis as unknown as { setTimeout: (run: () => void, ms: number) => void }).setTimeout
const settle = () => new Promise(resolve => later(() => resolve(undefined), 20))

async function prTab($: any) {
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.press({ key: 'tab-pr' })
  await settle()
  return ui
}

const texts = async (ui: any) => (await ui.findAll({ type: 'Text' })).map((t: FoundElement) => t.text)

test('the PR tab opens with 3 and is marked open', async ($, on) => {
  cli(on as never, { ...REPO, 'gh pr view': JSON.stringify(PR) })
  await start($, on)
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.press({ key: 'tab-pr' })
  expect((await ui.find({ type: 'Button', key: 'tab-pr' }))?.props.dimColor).toBe(false)
  expect((await ui.find({ type: 'Button', key: 'tab-pr' }))?.props.hotkey).toBe('3')
  await ui.unmount()
})

test('the PR tab shows the number, title, state, link and description', async ($, on) => {
  cli(on as never, { ...REPO, 'gh pr view': JSON.stringify(PR) })
  await start($, on)
  const ui = await prTab($)
  expect(await ui.find({ type: 'Text', text: '#12 feat: add the PR tab' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /open · https:\/\/github.com\/octo\/repo\/pull\/12/ })).toBeDefined()
  expect((await ui.find({ type: 'Markdown' }))?.props.text).toBe('Adds the **PR** tab.')
  await ui.unmount()
})

test('a draft PR says draft', async ($, on) => {
  cli(on as never, { ...REPO, 'gh pr view': JSON.stringify({ ...PR, isDraft: true }) })
  await start($, on)
  const ui = await prTab($)
  expect(await ui.find({ type: 'Text', text: /^draft · / })).toBeDefined()
  await ui.unmount()
})

test('checks list failed first, then running, then passed', async ($, on) => {
  cli(on as never, { ...REPO, 'gh pr view': JSON.stringify(PR) })
  await start($, on)
  const ui = await prTab($)
  const checks = (await texts(ui)).filter((t: string) => / (failed|running|passed|skipped)$/.test(t))
  expect(checks).toEqual(['✗ test failed', '… deploy/preview running', '✓ lint passed'])
  await ui.unmount()
})

test('reviews and comments merge newest first, with verdicts', async ($, on) => {
  cli(on as never, { ...REPO, 'gh pr view': JSON.stringify(PR) })
  await start($, on)
  const ui = await prTab($)
  const heads = (await texts(ui)).filter((t: string) => /^\w+ · 2026-/.test(t))
  expect(heads).toEqual([
    'reviewer · 2026-11-24 · changes requested',
    'octo · 2026-11-23',
    'bot · 2026-11-22 · commented',
  ])
  await ui.unmount()
})

test('the first draw shows Loading… without waiting for gh', async ($, on) => {
  cli(on as never, { ...REPO, 'gh pr view': 'hang' })
  await start($, on)
  const ui = await prTab($)
  expect(await ui.find({ type: 'Text', text: 'Loading…' })).toBeDefined()
  await ui.unmount()
})

test('the PR is fetched once, and again when r is pressed', async ($, on) => {
  const calls = cli(on as never, { ...REPO, 'gh pr view': JSON.stringify(PR) })
  await start($, on)
  const ui = await prTab($)
  await ui.press({ key: 'tab-docs' })
  await ui.press({ key: 'tab-pr' })
  await settle()
  expect(calls.filter(c => c.includes('gh pr view'))).toHaveLength(1)
  await ui.press({ key: 'refresh' })
  await settle()
  expect(calls.filter(c => c.includes('gh pr view'))).toHaveLength(2)
  await ui.unmount()
})

test('a branch change fetches the PR again', async ($, on) => {
  let branch = 'feat-pr\n'
  const calls: string[] = []
  on('process.run', (_, e) => {
    const line = e.argv.join(' ')
    calls.push(line)
    const stdout = line.includes('abbrev-ref') ? branch : line.includes('gh pr view') ? JSON.stringify(PR) : '/repo\n'
    return { value: { ...RAN, exitCode: 0, stdout, stderr: '' } }
  })
  await start($, on)
  const ui = await prTab($)
  branch = 'other\n'
  await ui.press({ key: 'tab-docs' })
  await ui.press({ key: 'tab-pr' })
  await settle()
  expect(calls.filter(c => c.includes('gh pr view'))).toHaveLength(2)
  await ui.unmount()
})

test('a branch without a PR says so', async ($, on) => {
  cli(on as never, { ...REPO, 'rev-parse --abbrev-ref HEAD': 'wip\n', 'gh pr view': GH_NO_PR })
  await start($, on)
  const ui = await prTab($)
  expect(await ui.find({ type: 'Text', text: 'No pull request for branch wip.' })).toBeDefined()
  await ui.unmount()
})

test('gh signed out says how to sign in', async ($, on) => {
  cli(on as never, { ...REPO, 'gh pr view': GH_SIGNED_OUT })
  await start($, on)
  const ui = await prTab($)
  expect(await ui.find({ type: 'Text', text: 'gh is not signed in: run `gh auth login`.' })).toBeDefined()
  await ui.unmount()
})

test('gh missing says it is not installed', async ($, on) => {
  cli(on as never, { ...REPO, 'gh pr view': NOT_INSTALLED })
  await start($, on)
  const ui = await prTab($)
  expect(await ui.find({ type: 'Text', text: 'gh is not installed.' })).toBeDefined()
  await ui.unmount()
})

test('outside git the PR tab says it needs a repository', async ($, on) => {
  cli(on as never, {})
  await start($, on)
  const ui = await prTab($)
  expect(await ui.find({ type: 'Text', text: /need a git repository/ })).toBeDefined()
  await ui.unmount()
})

test('/kaizen show pr opens the PR tab', async ($, on) => {
  cli(on as never, { ...REPO, 'gh pr view': JSON.stringify(PR) })
  await start($, on)
  await $.command.run({ ...RUN, command: 'kaizen', args: 'show pr' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect((await ui.find({ type: 'Button', key: 'tab-pr' }))?.props.dimColor).toBe(false)
  await ui.unmount()
})

test('a detached HEAD says no branch is checked out', async ($, on) => {
  const calls = cli(on as never, { ...REPO, 'rev-parse --abbrev-ref HEAD': 'HEAD\n', 'gh pr view': GH_NO_PR })
  await start($, on)
  const ui = await prTab($)
  expect(await ui.find({ type: 'Text', text: 'No branch checked out.' })).toBeDefined()
  expect(calls.some(c => c.includes('gh pr view'))).toBe(false)
  await ui.unmount()
})
