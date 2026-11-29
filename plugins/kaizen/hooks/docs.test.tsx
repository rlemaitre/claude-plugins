import { expect, test } from 'claude-code/testing'
import { splitDocument } from './docs'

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

// A 2x1 PNG: the IHDR chunk carries width 2 and height 1.
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAYAAAD0In+KAAAAC0lEQVR4nGNgYAAAAAMAAWgmWQ0AAAAASUVORK5CYII='
const RAN = { stderr: '', isStdoutTruncated: false, isStderrTruncated: false }
const FILE = { kind: 'file', size: 10, mtimeMs: 0, isLink: false }

function files(on: (event: string, hook: (...args: any[]) => unknown) => void, contents: Record<string, string>) {
  on('fs.stat', (_: unknown, e: { path: string }) => {
    if (!(e.path in contents)) throw new Error(`ENOENT: ${e.path}`)
    return { value: FILE }
  })
  on('fs.read', (_: unknown, e: { path: string; as?: string }) => {
    if (!(e.path in contents)) throw new Error(`ENOENT: ${e.path}`)
    return { value: e.as === 'bytes' ? { base64: contents[e.path] } : contents[e.path] }
  })
  on('ui.open', () => ({ value: { isPlaced: true } }))
}

test('splitDocument cuts text at pictures and Mermaid blocks', () => {
  const parts = splitDocument('# Plan\n\n![flow](flow.png)\n\nThen:\n\n```mermaid\ngraph TD; A-->B\n```\n\nEnd.')
  expect(parts.map(p => p.kind)).toEqual(['text', 'image', 'text', 'mermaid', 'text'])
  expect(parts[1]).toEqual({ kind: 'image', src: 'flow.png', alt: 'flow' })
  expect(parts[3]).toEqual({ kind: 'mermaid', source: 'graph TD; A-->B' })
})

test('a Markdown file draws under its path', async ($, on) => {
  files(on as never, { '/repo/plan.md': '# Plan\n\nShip it.' })
  await $.tool.call({ tool: 'mcp__kaizen__show', path: '/repo/plan.md' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: '/repo/plan.md' })).toBeDefined()
  expect((await ui.find({ type: 'Markdown' }))?.props.text).toContain('Ship it.')
  await ui.unmount()
})

test('a PNG link draws as an Image, relative to the document', async ($, on) => {
  files(on as never, { '/repo/doc.md': 'See ![chart](img/chart.png)', '/repo/img/chart.png': PNG })
  await $.tool.call({ tool: 'mcp__kaizen__show', path: '/repo/doc.md' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  const image = await ui.find({ type: 'Image' })
  expect(image?.props.source).toEqual({ png: PNG })
  expect(image?.props.alt).toBe('chart')
  await ui.unmount()
})

test('a Mermaid block converts to a PNG', async ($, on) => {
  files(on as never, { '/repo/flow.md': '```mermaid\ngraph TD; A-->B\n```' })
  on('process.run', () => ({ value: { ...RAN, exitCode: 0, stdout: PNG } }))
  await $.tool.call({ tool: 'mcp__kaizen__show', path: '/repo/flow.md' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect((await ui.find({ type: 'Image' }))?.props.source).toEqual({ png: PNG })
  await ui.unmount()
})

test('a Mermaid block that fails to convert shows its source', async ($, on) => {
  files(on as never, { '/repo/flow2.md': '```mermaid\ngraph LR; X-->Y\n```' })
  on('process.run', () => ({ value: { ...RAN, exitCode: 1, stdout: '' } }))
  await $.tool.call({ tool: 'mcp__kaizen__show', path: '/repo/flow2.md' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect((await ui.find({ type: 'Code' }))?.props.source).toBe('graph LR; X-->Y')
  await ui.unmount()
})

test('an SVG that fails to convert shows its alt text', async ($, on) => {
  files(on as never, { '/repo/d.md': '![the logo](logo.svg)', '/repo/logo.svg': '<svg/>' })
  on('process.run', () => {
    throw new Error('rsvg-convert: not found')
  })
  await $.tool.call({ tool: 'mcp__kaizen__show', path: '/repo/d.md' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /the logo/ })).toBeDefined()
  expect(await ui.find({ type: 'Image' })).toBeUndefined()
  await ui.unmount()
})

test('a PNG file on its own draws as an Image with its name', async ($, on) => {
  files(on as never, { '/repo/chart.png': PNG })
  await $.tool.call({ tool: 'mcp__kaizen__show', path: '/repo/chart.png' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect((await ui.find({ type: 'Image' }))?.props.alt).toBe('chart.png')
  await ui.unmount()
})

test('a missing file is refused and the pane keeps its document', async ($, on) => {
  files(on as never, { '/repo/plan.md': '# Plan' })
  await $.tool.call({ tool: 'mcp__kaizen__show', path: '/repo/plan.md' })
  const ran = await $.tool.call({ tool: 'mcp__kaizen__show', path: '/repo/nope.md' })
  expect(ran.deny).toContain('not found')
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: '/repo/plan.md' })).toBeDefined()
  await ui.unmount()
})

test('a PDF offers the default app, and opens only when pressed', async ($, on) => {
  files(on as never, { '/repo/report.pdf': 'binary' })
  const runs: string[][] = []
  on('process.run', (_, e) => {
    runs.push([...e.argv])
    return { value: { ...RAN, exitCode: 0, stdout: '' } }
  })
  const ran = await $.tool.call({ tool: 'mcp__kaizen__show', path: '/repo/report.pdf' })
  expect(JSON.stringify(ran)).toContain('default app')
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(runs).toEqual([])
  await ui.press({ key: 'open-default' })
  expect(runs).toEqual([['open', '/repo/report.pdf']])
  await ui.unmount()
})

test('an open pane switches to Docs when Claude shows a file', async ($, on) => {
  files(on as never, { '/repo/plan.md': '# Plan\n\nShip it.' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.press({ key: 'tab-changes' })
  await $.tool.call({ tool: 'mcp__kaizen__show', path: '/repo/plan.md' })
  expect((await ui.find({ type: 'Button', key: 'tab-docs' }))?.props.dimColor).toBe(false)
  expect((await ui.find({ type: 'Markdown' }))?.props.text).toContain('Ship it.')
  await ui.unmount()
})

test('an SVG shown again after it changed draws its new picture', async ($, on) => {
  files(on as never, { '/repo/live.svg': '<svg/>' })
  const pngs = [PNG, PNG.replace('AAAC0lEQVR4', 'AAAC0lEQVR5')]
  let run = 0
  on('process.run', () => ({ value: { ...RAN, exitCode: 0, stdout: pngs[Math.min(run++, 1)]! } }))
  await $.tool.call({ tool: 'mcp__kaizen__show', path: '/repo/live.svg' })
  const first = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await first.unmount()
  await $.tool.call({ tool: 'mcp__kaizen__show', path: '/repo/live.svg' })
  const again = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect((await again.find({ type: 'Image' }))?.props.source).toEqual({ png: pngs[1] })
  await again.unmount()
})

test('a PNG over 2 MiB draws its alt text, not an Image', async ($, on) => {
  const big = PNG + 'A'.repeat(3 * 1024 * 1024)
  files(on as never, { '/repo/huge.png': big })
  await $.tool.call({ tool: 'mcp__kaizen__show', path: '/repo/huge.png' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Image' })).toBeUndefined()
  expect(await ui.find({ type: 'Text', text: /huge\.png/ })).toBeDefined()
  await ui.unmount()
})

test('a document of an OpenSpec change offers its sibling Markdown files', async ($, on) => {
  const dir = '/repo/openspec/changes/0001-x'
  files(on as never, { [`${dir}/design.md`]: '# Design', [`${dir}/proposal.md`]: '# Proposal' })
  on('process.run', () => ({
    value: { ...RAN, exitCode: 0, stdout: `${dir}/proposal.md\n${dir}/design.md\n` },
  }))
  await $.tool.call({ tool: 'mcp__kaizen__show', path: `${dir}/design.md` })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Button', key: `file-${dir}/proposal.md` })).toBeDefined()
  expect((await ui.find({ type: 'Button', key: `file-${dir}/design.md` }))?.props.dimColor).toBe(false)
  await ui.unmount()
})

test('a document of an archived change lists only the files of that change', async ($, on) => {
  const dir = '/repo/openspec/changes/archive/2026-11-28-0001-x'
  files(on as never, { [`${dir}/design.md`]: '# Design' })
  const runs: string[][] = []
  on('process.run', (_, e) => {
    runs.push([...e.argv])
    return { value: { ...RAN, exitCode: 0, stdout: `${dir}/proposal.md\n${dir}/design.md\n` } }
  })
  await $.tool.call({ tool: 'mcp__kaizen__show', path: `${dir}/design.md` })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(runs).toEqual([['find', dir, '-name', '*.md']])
  await ui.unmount()
})

test('the files of a change take letter keys drawn before their names', async ($, on) => {
  const dir = '/repo/openspec/changes/0002-y'
  files(on as never, { [`${dir}/design.md`]: '# Design', [`${dir}/tasks.md`]: '# Tasks' })
  on('process.run', () => ({ value: { ...RAN, exitCode: 0, stdout: `${dir}/tasks.md\n${dir}/design.md\n` } }))
  await $.tool.call({ tool: 'mcp__kaizen__show', path: `${dir}/design.md` })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  const tasks = await ui.find({ type: 'Button', key: `file-${dir}/tasks.md` })
  expect([tasks?.props.label, tasks?.props.hotkey]).toEqual(['tasks.md', 'b'])
  await ui.press({ key: `file-${dir}/tasks.md` })
  expect((await ui.find({ type: 'Markdown' }))?.props.text).toContain('# Tasks')
  await ui.unmount()
})

test('h goes back to the document shown before, then the back action goes away', async ($, on) => {
  files(on as never, { '/repo/plan.md': '# Plan', '/repo/report.md': '# Report' })
  await $.tool.call({ tool: 'mcp__kaizen__show', path: '/repo/plan.md' })
  await $.tool.call({ tool: 'mcp__kaizen__show', path: '/repo/report.md' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  const back = await ui.find({ type: 'Button', key: 'back' })
  expect([back?.props.label, back?.props.hotkey]).toEqual(['back', 'h'])
  await ui.press({ key: 'back' })
  expect((await ui.find({ type: 'Markdown' }))?.props.text).toContain('# Plan')
  expect(await ui.find({ type: 'Button', key: 'back' })).toBeUndefined()
  await ui.unmount()
})

test('the first document has no back action, and showing it again adds none', async ($, on) => {
  files(on as never, { '/repo/plan.md': '# Plan' })
  await $.tool.call({ tool: 'mcp__kaizen__show', path: '/repo/plan.md' })
  await $.tool.call({ tool: 'mcp__kaizen__show', path: '/repo/plan.md' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Button', key: 'back' })).toBeUndefined()
  await ui.unmount()
})

test('a change file pressed can be left with h', async ($, on) => {
  const dir = '/repo/openspec/changes/0003-z'
  files(on as never, { [`${dir}/design.md`]: '# Design', [`${dir}/tasks.md`]: '# Tasks' })
  on('process.run', () => ({ value: { ...RAN, exitCode: 0, stdout: `${dir}/tasks.md\n${dir}/design.md\n` } }))
  await $.tool.call({ tool: 'mcp__kaizen__show', path: `${dir}/design.md` })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.press({ key: `file-${dir}/tasks.md` })
  await ui.press({ key: 'back' })
  expect((await ui.find({ type: 'Markdown' }))?.props.text).toContain('# Design')
  await ui.unmount()
})

test('/kaizen show with a relative path resolves it from the session directory', async ($, on) => {
  const dir = '/repo/openspec/changes/0004-w'
  files(on as never, { [`${dir}/design.md`]: '# Design', [`${dir}/tasks.md`]: '# Tasks' })
  on('session.cwd', () => ({ value: '/repo' }))
  on('process.run', () => ({ value: { ...RAN, exitCode: 0, stdout: `${dir}/tasks.md\n${dir}/design.md\n` } }))
  const run = { origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 160 } } as const
  await $.command.run({ ...run, command: 'kaizen', args: 'show openspec/changes/0004-w/design.md' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: `${dir}/design.md` })).toBeDefined()
  expect(await ui.find({ type: 'Button', key: `file-${dir}/tasks.md` })).toBeDefined()
  await ui.unmount()
})

test('no button repeats its key in its label: the engine draws "key: label" itself', async ($, on) => {
  const dir = '/repo/openspec/changes/0005-v'
  files(on as never, { '/repo/plan.md': '# Plan', [`${dir}/design.md`]: '# Design', [`${dir}/tasks.md`]: '# Tasks' })
  on('process.run', () => ({ value: { ...RAN, exitCode: 0, stdout: `${dir}/tasks.md\n${dir}/design.md\n` } }))
  await $.tool.call({ tool: 'mcp__kaizen__show', path: '/repo/plan.md' })
  await $.tool.call({ tool: 'mcp__kaizen__show', path: `${dir}/design.md` })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  const repeated: string[] = []
  for (const id of ['docs', 'changes', 'pr', 'issue']) {
    await ui.press({ key: `tab-${id}` })
    for (const b of await ui.findAll({ type: 'Button' })) {
      const { label, hotkey } = b.props as { label?: string; hotkey?: string }
      if (hotkey && label?.startsWith(`${hotkey} `)) repeated.push(label)
    }
  }
  expect(repeated).toEqual([])
  await ui.unmount()
})
