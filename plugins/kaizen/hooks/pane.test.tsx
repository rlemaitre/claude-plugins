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
  const ran = await $.tool.call({ tool: 'mcp__kaizen__show', path: '/repo/plan.md' })
  expect(opened).toHaveLength(1)
  expect(ran.deny).toBeUndefined()
})

test('the tab row labels each tab with its number and makes the open one bold', async $ => {
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  const labels = await Promise.all(
    ['docs', 'changes', 'pr', 'issue'].map(async id => (await ui.find({ type: 'Button', key: `tab-${id}` }))?.props),
  )
  expect(labels.map(p => [p?.hotkey, p?.label])).toEqual([
    ['1', 'Docs'],
    ['2', 'Changes'],
    ['3', 'PR'],
    ['4', 'Issue'],
  ])
  expect(await ui.find({ type: 'Text', text: 'Docs' })).toMatchObject({ props: { bold: true } })
  expect(await ui.find({ type: 'Text', text: 'Changes' })).toBeUndefined()
  await ui.unmount()
})

test('every tab has an actions row ending with esc close, then a rule line', async ($, on) => {
  on('process.run', () => ({
    value: { exitCode: 1, stdout: '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false },
  }))
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  for (const id of ['docs', 'changes', 'pr', 'issue']) {
    await ui.press({ key: `tab-${id}` })
    expect(await ui.find({ type: 'Text', text: 'esc close' })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: '─'.repeat(60) })).toBeDefined()
  }
  await ui.unmount()
})

test('PR and Issue show r refresh in the actions row', async ($, on) => {
  on('process.run', () => ({
    value: { exitCode: 1, stdout: '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false },
  }))
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  for (const id of ['pr', 'issue']) {
    await ui.press({ key: `tab-${id}` })
    const refresh = await ui.find({ type: 'Button', key: 'refresh' })
    expect([refresh?.props.label, refresh?.props.hotkey]).toEqual(['refresh', 'r'])
  }
  await ui.press({ key: 'tab-changes' })
  expect(await ui.find({ type: 'Button', key: 'refresh' })).toBeUndefined()
  await ui.unmount()
})

test('a file kaizen cannot draw shows o open in the actions row', async ($, on) => {
  on('fs.stat', () => ({ value: { kind: 'file', size: 6, mtimeMs: 0, isLink: false } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  await $.tool.call({ tool: 'mcp__kaizen__show', path: '/repo/report.pdf' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  const open = await ui.find({ type: 'Button', key: 'open-default' })
  expect([open?.props.label, open?.props.hotkey]).toEqual(['open', 'o'])
  await ui.unmount()
})
