import type { EngineInterface, On, RenderElement, RenderInput } from 'claude-code'

export const PANE = 'kaizen'
export const SHOW_TOOL = 'mcp__kaizen__show'

export const SHOW_SPEC = {
  name: 'show',
  description:
    "Show a file to Raph in kaizen's pane, inside Claude Code: a Markdown document (a plan, a spec, a report) " +
    'with its images and Mermaid diagrams, or a PNG or SVG image. Use it whenever Raph should read or see a file. ' +
    'Pass an absolute path.',
  inputSchema: {
    type: 'object',
    properties: { path: { type: 'string', description: 'Absolute path of a Markdown, PNG or SVG file' } },
    required: ['path'],
  },
  isDeferred: false,
} as const

type Tab = 'docs' | 'changes'

const TABS: { id: Tab; label: string; hotkey: string }[] = [
  { id: 'docs', label: 'Docs', hotkey: '1' },
  { id: 'changes', label: 'Changes', hotkey: '2' },
]

// What the pane shows, kept for the session: reopening it shows the same tab and document.
let tab: Tab = 'docs'
let docPath: string | undefined

export async function showPath($: EngineInterface, path: string): Promise<string> {
  docPath = path
  tab = 'docs'
  await openPane($)
  return `Showing ${path} in the kaizen pane.`
}

export async function openPane($: EngineInterface): Promise<void> {
  await $.ui.open({ id: PANE, title: PANE, focus: true, closeOnEscape: true })
}

function tabRow($: EngineInterface, e: RenderInput): RenderElement {
  const { Box, Button } = $.ui.resolve(e)
  return Box({
    flexDirection: 'row',
    columnGap: 3,
    children: TABS.map(t =>
      Button({
        key: `tab-${t.id}`,
        label: t.label,
        hotkey: t.hotkey,
        plain: true,
        dimColor: tab !== t.id,
        onPress: () => {
          tab = t.id
          void $.ui.invalidate('ui.render')
        },
      }),
    ),
  })
}

function body($: EngineInterface, e: RenderInput): RenderElement {
  const { Text } = $.ui.resolve(e)
  return tab === 'docs'
    ? Text({ dimColor: true, children: ['No document shown yet.'] })
    : Text({ dimColor: true, children: ['No changes yet.'] })
}

export function registerPane(on: On): void {
  on('tool.call', { tool: SHOW_TOOL }, async ($, e) => {
    const path = (e.input as { path?: unknown }).path
    if (typeof path !== 'string' || !path.startsWith('/')) return { deny: 'kaizen show: pass an absolute path' }
    return { result: await showPath($, path) }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    return Box({ flexDirection: 'column', children: [tabRow($, e), Text({ children: [' '] }), body($, e)] })
  })
}
