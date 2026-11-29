import type { EngineInterface, On, RenderElement, RenderInput } from 'claude-code'

import { renderChanges, trackCall } from './changes'
import { kindOf, renderDoc } from './docs'
import { refreshIssue, renderIssue } from './issue'
import { refreshPr, renderPr } from './pr'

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

export type Tab = 'docs' | 'changes' | 'pr' | 'issue'

const TABS: { id: Tab; label: string; hotkey: string }[] = [
  { id: 'docs', label: 'Docs', hotkey: '1' },
  { id: 'changes', label: 'Changes', hotkey: '2' },
  { id: 'pr', label: 'PR', hotkey: '3' },
  { id: 'issue', label: 'Issue', hotkey: '4' },
]

// List keys: a to z without the action keys (h back, o open, r refresh). Items past the last have no key.
const LETTERS = [...'abcdefgijklmnpqstuvwxyz']

export function lettered(i: number, label: string): { label: string; hotkey?: string } {
  const hotkey = LETTERS[i]
  return hotkey ? { label: `${hotkey} ${label}`, hotkey } : { label }
}

// What the pane shows, kept for the session: reopening it shows the same tab and document.
let tab: Tab = 'docs'
let docPath: string | undefined
// The documents shown before docPath, the last one on top: h goes back.
const history: string[] = []

function showDoc(path: string): void {
  if (docPath !== undefined && docPath !== path) history.push(docPath)
  docPath = path
}

export type Shown = { text: string; isError?: true }

export async function showPath($: EngineInterface, path: string): Promise<Shown> {
  const stat = await $.fs.stat(path).catch(() => undefined)
  if (stat?.kind !== 'file') return { text: `kaizen show: ${path} not found.`, isError: true }
  showDoc(path)
  tab = 'docs'
  await openPane($)
  // An open pane draws only when asked: ask, now that it shows something else.
  await $.ui.invalidate('ui.render')
  if (kindOf(path) === 'other') {
    return {
      text:
        `kaizen can't draw ${path}: the Docs tab offers to open it with the default app. ` +
        'Ask Raph whether he wants that; it opens only when he presses the button.',
    }
  }
  return { text: `Showing ${path} in the kaizen pane.` }
}

export async function showTab($: EngineInterface, next: Tab): Promise<void> {
  tab = next
  await openPane($)
  await $.ui.invalidate('ui.render')
}

export async function openPane($: EngineInterface): Promise<void> {
  await $.ui.open({ id: PANE, title: PANE, focus: true, closeOnEscape: true })
}

function tabRow($: EngineInterface, e: RenderInput): RenderElement {
  const { Box, Button, Text } = $.ui.resolve(e)
  return Box({
    flexDirection: 'row',
    columnGap: 3,
    children: TABS.map(t =>
      Button({
        key: `tab-${t.id}`,
        label: `${t.hotkey} ${t.label}`,
        hotkey: t.hotkey,
        plain: true,
        dimColor: tab !== t.id,
        children: tab === t.id ? [Text({ bold: true, children: [`${t.hotkey} ${t.label}`] })] : undefined,
        onPress: () => {
          tab = t.id
          void $.ui.invalidate('ui.render')
        },
      }),
    ),
  })
}

// The Markdown files of the OpenSpec change the shown document belongs to: proposal, design, tasks and spec deltas.
async function changeFiles($: EngineInterface, path: string): Promise<{ dir: string; files: string[] } | undefined> {
  const dir = /^(.*\/openspec\/changes\/(?:archive\/)?[^/]+)\//.exec(path)?.[1]
  if (!dir) return undefined
  const ran = await $.process.run(['find', dir, '-name', '*.md'], { timeoutMs: 5_000 }).catch(() => undefined)
  const files = ran?.exitCode === 0 ? ran.stdout.split('\n').filter(Boolean).sort() : []
  return files.length > 1 ? { dir, files } : undefined
}

async function docsTab($: EngineInterface, e: RenderInput, columns: number): Promise<RenderElement[]> {
  const { Box, Button, Text } = $.ui.resolve(e)
  if (docPath === undefined) return [Text({ dimColor: true, children: ['No document shown yet.'] })]
  const path = docPath
  const head = Text({ dimColor: true, children: [path] })
  if (kindOf(path) === 'other') return [head, Text({ children: ["kaizen can't draw this file: o opens it."] })]
  const change = await changeFiles($, path)
  const files = change
    ? [
        Box({
          flexDirection: 'row',
          flexWrap: 'wrap',
          columnGap: 2,
          children: change.files.map((file, i) =>
            Button({
              key: `file-${file}`,
              ...lettered(i, file.slice(change.dir.length + 1)),
              plain: true,
              dimColor: file !== path,
              onPress: () => {
                showDoc(file)
                void $.ui.invalidate('ui.render')
              },
            }),
          ),
        }),
      ]
    : []
  try {
    return [head, ...files, ...(await renderDoc($, e, path, columns))]
  } catch {
    return [head, Text({ children: ['This file can no longer be read.'] })]
  }
}

// The open tab's actions, each labelled with its key. The PR and Issue tabs keep what they fetched: r fetches again.
function actionsRow($: EngineInterface, e: RenderInput): RenderElement {
  const { Box, Button, Text } = $.ui.resolve(e)
  const action = (key: string, hotkey: string, label: string, onPress: () => void) =>
    Button({ key, label: `${hotkey} ${label}`, hotkey, plain: true, dimColor: true, onPress })
  const out: RenderElement[] = []
  const path = docPath
  if (tab === 'docs' && history.length > 0) {
    out.push(
      action('back', 'h', 'back', () => {
        docPath = history.pop()
        void $.ui.invalidate('ui.render')
      }),
    )
  }
  if (tab === 'docs' && path !== undefined && kindOf(path) === 'other') {
    out.push(action('open-default', 'o', 'open', () => void $.process.run(['open', path])))
  }
  if (tab === 'pr' || tab === 'issue') {
    const refresh = tab === 'pr' ? refreshPr : refreshIssue
    out.push(
      action('refresh', 'r', 'refresh', () => {
        refresh()
        void $.ui.invalidate('ui.render')
      }),
    )
  }
  out.push(Text({ dimColor: true, children: ['esc close'] }))
  return Box({ flexDirection: 'row', columnGap: 3, children: out })
}

async function body($: EngineInterface, e: RenderInput, columns: number): Promise<RenderElement[]> {
  if (tab === 'docs') return docsTab($, e, columns)
  if (tab === 'changes') return renderChanges($, e, lettered)
  if (tab === 'pr') return renderPr($, e)
  return renderIssue($, e)
}

export function registerPane(on: On): void {
  on('tool.call', { tool: SHOW_TOOL }, async ($, e) => {
    // A tool's arguments arrive at the top level of the event.
    const path = (e as { path?: unknown }).path
    if (typeof path !== 'string' || !path.startsWith('/')) return { deny: 'kaizen show: pass an absolute path' }
    const shown = await showPath($, path)
    return shown.isError ? { deny: shown.text } : { result: shown.text }
  })

  // Every tool call: note the files it changed, once it ran.
  on('tool.call', async ($, e, next) => {
    const ran = await next(e)
    // Tracking runs git status after a Bash call: never make the call wait for it.
    if (ran.deny === undefined && ran.isError !== true) {
      void trackCall($, String(e.tool), e).then(changed => changed && $.ui.invalidate('ui.render'))
    }
    return ran
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    const columns = (e.props as { bodyColumns?: number }).bodyColumns ?? 80
    const rule = Text({ dimColor: true, children: ['─'.repeat(columns)] })
    return Box({
      flexDirection: 'column',
      children: [tabRow($, e), actionsRow($, e), rule, ...(await body($, e, columns))],
    })
  })
}
