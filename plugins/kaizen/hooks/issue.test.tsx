import { expect, test } from 'claude-code/testing'
import type { FoundElement } from 'claude-code/testing'

import {
  GH_ISSUE,
  GH_NO_ISSUE,
  GH_NO_PR,
  LINEAR_COMMENTS,
  LINEAR_CONTEXT_FOUND,
  LINEAR_CONTEXT_NONE,
  LINEAR_ISSUE,
  LINEAR_NO_ISSUE,
  LINEAR_SIGNED_OUT,
  NOT_INSTALLED,
  PR,
} from './cli-fixtures'
import { parseRef } from './issue'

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

const repo = (branch: string) => ({
  'rev-parse --show-toplevel': '/repo\n',
  'rev-parse --abbrev-ref HEAD': `${branch}\n`,
  'status --porcelain': '',
})
const NO_PR = { 'gh pr view': GH_NO_PR }
const NO_CONTEXT = { 'linear-cli context': JSON.stringify(LINEAR_CONTEXT_NONE) }
const LINEAR = {
  'linear-cli issues get RAP-123': JSON.stringify(LINEAR_ISSUE),
  'linear-cli comments list RAP-123': JSON.stringify(LINEAR_COMMENTS),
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

async function issueTab($: any) {
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.press({ key: 'tab-issue' })
  await settle()
  return ui
}

const show = ($: any, args: string) => $.command.run({ ...RUN, command: 'kaizen', args })
const head = (ui: any, text: string | RegExp) => ui.find({ type: 'Text', text })

test('refs parse as GitHub numbers, Linear ids and issue URLs', () => {
  expect(parseRef('#42')).toEqual({ kind: 'github', number: 42 })
  expect(parseRef('42')).toEqual({ kind: 'github', number: 42 })
  expect(parseRef('RAP-123')).toEqual({ kind: 'linear', id: 'RAP-123' })
  expect(parseRef('https://github.com/octo/repo/issues/7')).toEqual({
    kind: 'github',
    number: 7,
    url: 'https://github.com/octo/repo/issues/7',
  })
  expect(parseRef('https://linear.app/ws/issue/RAP-9/some-title')).toEqual({ kind: 'linear', id: 'RAP-9' })
  expect(parseRef('fix-login')).toBeUndefined()
})

test('a bad ref is refused with the forms it takes', async ($, on) => {
  cli(on as never, repo('wip'))
  await start($, on)
  const { text } = await show($, 'show issue fix-login')
  expect(text).toContain('RAP-123, #42')
})

test('the Issue tab opens with 4 and is marked open', async ($, on) => {
  cli(on as never, { ...repo('wip'), ...NO_PR, ...NO_CONTEXT })
  await start($, on)
  const ui = await issueTab($)
  expect((await ui.find({ type: 'Button', key: 'tab-issue' }))?.props.dimColor).toBe(false)
  expect((await ui.find({ type: 'Button', key: 'tab-issue' }))?.props.hotkey).toBe('4')
  await ui.unmount()
})

test('the issue the PR closes is shown when none is named', async ($, on) => {
  cli(on as never, {
    ...repo('9-other'),
    'gh pr view': JSON.stringify(PR),
    'gh issue view https://github.com/octo/repo/issues/42': JSON.stringify(GH_ISSUE),
  })
  await start($, on)
  const ui = await issueTab($)
  expect(await head(ui, '#42 Login fails')).toBeDefined()
  expect(await head(ui, 'open · https://github.com/octo/repo/issues/42')).toBeDefined()
  expect((await ui.find({ type: 'Markdown' }))?.props.text).toBe('Steps to reproduce.')
  await ui.unmount()
})

test('a named issue wins over the one the PR closes', async ($, on) => {
  cli(on as never, {
    ...repo('feat'),
    'gh pr view': JSON.stringify(PR),
    'gh issue view 7': JSON.stringify({ ...GH_ISSUE, number: 7, title: 'Named' }),
  })
  await start($, on)
  await show($, 'show issue #7')
  const ui = await issueTab($)
  expect(await head(ui, '#7 Named')).toBeDefined()
  await ui.unmount()
})

test('without a PR, the issue linear-cli context finds is shown', async ($, on) => {
  cli(on as never, {
    ...repo('rap-123-fix-login'),
    ...NO_PR,
    'linear-cli context': JSON.stringify(LINEAR_CONTEXT_FOUND),
    ...LINEAR,
  })
  await start($, on)
  const ui = await issueTab($)
  expect(await head(ui, 'RAP-123 Fix login')).toBeDefined()
  expect(await head(ui, 'In Progress · https://linear.app/ws/issue/RAP-123/fix-login')).toBeDefined()
  await ui.unmount()
})

test('a context guess (found: false) is not used', async ($, on) => {
  const calls = cli(on as never, { ...repo('wip'), ...NO_PR, ...NO_CONTEXT })
  await start($, on)
  const ui = await issueTab($)
  expect(calls.some(c => c.includes('issues get'))).toBe(false)
  expect(await head(ui, 'No issue found for branch wip: `/kaizen show issue <ref>` names one.')).toBeDefined()
  await ui.unmount()
})

test('a number at the start of the branch names a GitHub issue', async ($, on) => {
  cli(on as never, { ...repo('42-fix-login'), ...NO_PR, ...NO_CONTEXT, 'gh issue view 42': JSON.stringify(GH_ISSUE) })
  await start($, on)
  const ui = await issueTab($)
  expect(await head(ui, '#42 Login fails')).toBeDefined()
  await ui.unmount()
})

test('a number elsewhere in the branch name does not', async ($, on) => {
  const calls = cli(on as never, { ...repo('fix-42'), ...NO_PR, ...NO_CONTEXT })
  await start($, on)
  const ui = await issueTab($)
  expect(calls.some(c => c.includes('gh issue view'))).toBe(false)
  expect(await head(ui, /No issue found for branch fix-42/)).toBeDefined()
  await ui.unmount()
})

const commentHeads = async (ui: any) =>
  (await ui.findAll({ type: 'Text' })).map((t: FoundElement) => t.text).filter((t: string) => / · 2026-/.test(t))

test('a GitHub issue lists its comments newest first', async ($, on) => {
  cli(on as never, { ...repo('42-fix-login'), ...NO_PR, ...NO_CONTEXT, 'gh issue view 42': JSON.stringify(GH_ISSUE) })
  await start($, on)
  const ui = await issueTab($)
  expect(await commentHeads(ui)).toEqual(['reviewer · 2026-11-21', 'octo · 2026-11-20'])
  await ui.unmount()
})

test('a Linear issue lists its description and comments newest first', async ($, on) => {
  cli(on as never, { ...repo('feat'), ...NO_PR, ...LINEAR })
  await start($, on)
  await show($, 'show issue RAP-123')
  const ui = await issueTab($)
  expect((await ui.find({ type: 'Markdown' }))?.props.text).toBe('The login form loses the session.')
  expect(await commentHeads(ui)).toEqual(['Sam · 2026-11-21', 'Raph · 2026-11-20'])
  await ui.unmount()
})

test('the first draw shows Loading… without waiting', async ($, on) => {
  cli(on as never, { ...repo('feat'), 'gh issue view 7': 'hang' })
  await start($, on)
  await show($, 'show issue 7')
  const ui = await issueTab($)
  expect(await head(ui, 'Loading…')).toBeDefined()
  await ui.unmount()
})

test('r fetches the issue again, and so does naming another', async ($, on) => {
  const calls = cli(on as never, {
    ...repo('feat'),
    'gh issue view 7': JSON.stringify({ ...GH_ISSUE, number: 7 }),
    ...LINEAR,
  })
  await start($, on)
  await show($, 'show issue 7')
  const ui = await issueTab($)
  await ui.press({ key: 'refresh' })
  await settle()
  expect(calls.filter(c => c.includes('gh issue view 7'))).toHaveLength(2)
  await show($, 'show issue RAP-123')
  await settle()
  expect(await head(ui, 'RAP-123 Fix login')).toBeDefined()
  await ui.unmount()
})

test('an unknown GitHub issue says so', async ($, on) => {
  cli(on as never, { ...repo('feat'), 'gh issue view 99999': GH_NO_ISSUE })
  await start($, on)
  await show($, 'show issue #99999')
  const ui = await issueTab($)
  expect(await head(ui, 'GitHub issue #99999 not found.')).toBeDefined()
  await ui.unmount()
})

test('an unknown Linear issue says so', async ($, on) => {
  cli(on as never, { ...repo('feat'), 'linear-cli issues get': LINEAR_NO_ISSUE, 'linear-cli comments': '{}' })
  await start($, on)
  await show($, 'show issue RAP-9')
  const ui = await issueTab($)
  expect(await head(ui, 'Linear issue RAP-9 not found.')).toBeDefined()
  await ui.unmount()
})

test('linear-cli signed out says how to sign in', async ($, on) => {
  cli(on as never, { ...repo('feat'), 'linear-cli': LINEAR_SIGNED_OUT })
  await start($, on)
  await show($, 'show issue RAP-9')
  const ui = await issueTab($)
  expect(await head(ui, 'linear-cli is not signed in: run `linear-cli auth login`.')).toBeDefined()
  await ui.unmount()
})

test('linear-cli missing says it is not installed', async ($, on) => {
  cli(on as never, { ...repo('feat'), 'linear-cli': [127, 'sh: linear-cli: command not found'] })
  await start($, on)
  await show($, 'show issue RAP-9')
  const ui = await issueTab($)
  expect(await head(ui, 'linear-cli is not installed.')).toBeDefined()
  await ui.unmount()
})

test('gh missing says it is not installed', async ($, on) => {
  cli(on as never, { ...repo('feat'), 'gh issue view': NOT_INSTALLED })
  await start($, on)
  await show($, 'show issue 7')
  const ui = await issueTab($)
  expect(await head(ui, 'gh is not installed.')).toBeDefined()
  await ui.unmount()
})

test('/kaizen show issue <ref> opens the Issue tab', async ($, on) => {
  cli(on as never, { ...repo('feat'), ...LINEAR })
  await start($, on)
  await show($, 'show issue RAP-123')
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect((await ui.find({ type: 'Button', key: 'tab-issue' }))?.props.dimColor).toBe(false)
  await ui.unmount()
})

test('lowercase Linear ids and URLs with a fragment or query parse', () => {
  expect(parseRef('rap-123')).toEqual({ kind: 'linear', id: 'RAP-123' })
  expect(parseRef('https://github.com/octo/repo/issues/42#issuecomment-1')).toEqual({
    kind: 'github',
    number: 42,
    url: 'https://github.com/octo/repo/issues/42',
  })
  expect(parseRef('https://github.com/octo/repo/issues/42?q=1')?.kind).toBe('github')
  expect(parseRef('https://linear.app/ws/issue/RAP-9#comment-1')).toEqual({ kind: 'linear', id: 'RAP-9' })
  expect(parseRef('https://github.com/octo/repo/pull/12')).toBeUndefined()
})

test('the same number in another repo is a different issue', async ($, on) => {
  const calls = cli(on as never, {
    ...repo('feat'),
    'gh issue view https://github.com/other/repo/issues/5': JSON.stringify({ ...GH_ISSUE, number: 5, title: 'Other' }),
    'gh issue view 5': JSON.stringify({ ...GH_ISSUE, number: 5, title: 'Local' }),
  })
  await start($, on)
  await show($, 'show issue #5')
  const ui = await issueTab($)
  await show($, 'show issue https://github.com/other/repo/issues/5')
  await settle()
  expect(await head(ui, '#5 Other')).toBeDefined()
  expect(calls.some(c => c.includes('other/repo/issues/5'))).toBe(true)
  await ui.unmount()
})

test('r on the Issue tab also fetches the PR again', async ($, on) => {
  const calls = cli(on as never, {
    ...repo('9-other'),
    'gh pr view': JSON.stringify(PR),
    'gh issue view': JSON.stringify(GH_ISSUE),
  })
  await start($, on)
  const ui = await issueTab($)
  await ui.press({ key: 'refresh' })
  await settle()
  expect(calls.filter(c => c.includes('gh pr view'))).toHaveLength(2)
  await ui.unmount()
})
