import { expect, test } from 'claude-code/testing'

const RUN = { origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 160 } } as const
const PANE = {
  plugin: 'kaizen',
  component: 'Pane',
  requestId: 'kaizen',
  props: {
    title: 'kaizen',
    isFocused: true,
    bodyColumns: 60,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 40 },
    view: {},
  },
} as const

test('/kaizen show opens a pane titled kaizen', async ($, on) => {
  const opened: unknown[] = []
  on('ui.open', (_, e) => {
    opened.push(e)
    return { value: { isPlaced: true } }
  })
  const { text } = await $.command.run({ ...RUN, command: 'kaizen', args: 'show' })
  expect(opened).toEqual([expect.objectContaining({ id: 'kaizen', title: 'kaizen' })])
  expect(text).toBe('kaizen pane opened.')
})

test('the pane opens on Docs, and its tab row marks it', async $ => {
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect((await ui.find({ type: 'Button', key: 'tab-docs' }))?.props.dimColor).toBe(false)
  expect((await ui.find({ type: 'Button', key: 'tab-changes' }))?.props.dimColor).toBe(true)
  await ui.unmount()
})

test('pressing the Changes tab shows it and marks it open', async $ => {
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.press({ key: 'tab-changes' })
  expect((await ui.find({ type: 'Button', key: 'tab-changes' }))?.props.dimColor).toBe(false)
  expect((await ui.find({ type: 'Button', key: 'tab-changes' }))?.props.hotkey).toBe('2')
  expect(await ui.find({ type: 'Text', text: /No changes yet/ })).toBeDefined()
  await ui.unmount()
})

test('reopening the pane keeps the open tab', async ($, on) => {
  on('ui.open', () => ({ value: { isPlaced: true } }))
  const first = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await first.press({ key: 'tab-changes' })
  await first.unmount()
  await $.command.run({ ...RUN, command: 'kaizen', args: 'show' })
  const again = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect((await again.find({ type: 'Button', key: 'tab-changes' }))?.props.dimColor).toBe(false)
  await again.unmount()
})

test('the show tool is registered for Claude, with a path input', async ($, on) => {
  const specs: { name: string; isDeferred?: unknown; inputSchema?: unknown }[] = []
  on('command.register', () => ({ value: { command: 'kaizen' } }))
  on('tool.register', (_, e) => {
    specs.push(e)
    return { value: { tool: 'mcp__kaizen__show' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  const show = specs.find(s => s.name === 'show')
  expect(show?.isDeferred).toBe(false)
  expect(JSON.stringify(show?.inputSchema)).toContain('"path"')
})

test('the show tool opens the pane on Docs', async ($, on) => {
  const opened: unknown[] = []
  on('ui.open', (_, e) => {
    opened.push(e)
    return { value: { isPlaced: true } }
  })
  on('fs.read', () => ({ value: '# Plan' }))
  on('fs.stat', () => ({ value: { kind: 'file', size: 6, mtimeMs: 0, isLink: false } }))
  const ran = await $.tool.call({ tool: 'mcp__kaizen__show', input: { path: '/repo/plan.md' } })
  expect(opened).toHaveLength(1)
  expect(ran.isError).toBeUndefined()
})
