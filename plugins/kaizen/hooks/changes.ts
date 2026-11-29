import type { EngineInterface, RenderElement, RenderInput } from 'claude-code'

const FILE_TOOLS: Record<string, string> = {
  Edit: 'file_path',
  Write: 'file_path',
  MultiEdit: 'file_path',
  NotebookEdit: 'notebook_path',
}

type Selected = { kind: 'file'; path: string } | { kind: 'commit'; hash: string }

// The session's changes, newest first, and what the tab shows.
let root: string | undefined
let startedAt = ''
let status = new Set<string>()
let files: string[] = []
let selected: Selected | undefined

async function git($: EngineInterface, ...args: string[]): Promise<string | undefined> {
  if (root === undefined && args[0] !== 'rev-parse') return undefined
  try {
    const ran = await $.process.run(['git', '-C', root ?? args.pop()!, ...args], { timeoutMs: 10_000 })
    return ran.exitCode === 0 ? ran.stdout : undefined
  } catch {
    return undefined
  }
}

// Tracked files only (-uno): a large repo's untracked tree is never walked.
async function statusLines($: EngineInterface): Promise<Set<string>> {
  const out = await git($, 'status', '--porcelain', '-uno')
  return new Set((out ?? '').split('\n').filter(Boolean))
}

export function repoRoot(): string | undefined {
  return root
}

export async function currentBranch($: EngineInterface): Promise<string | undefined> {
  // A detached HEAD (a rebase, a tag) prints HEAD: no branch.
  const branch = (await git($, 'rev-parse', '--abbrev-ref', 'HEAD'))?.trim()
  return branch && branch !== 'HEAD' ? branch : undefined
}

function touch(path: string): void {
  files = [path, ...files.filter(f => f !== path)]
}

export async function startChanges($: EngineInterface, cwd: string): Promise<void> {
  root = (await git($, 'rev-parse', '--show-toplevel', cwd))?.trim() || undefined
  startedAt = new Date().toISOString()
  status = await statusLines($)
  files = []
  selected = undefined
}

// Notes the files a tool call changed; true when the list changed, so the pane can redraw.
export async function trackCall($: EngineInterface, tool: string, input: unknown): Promise<boolean> {
  const field = FILE_TOOLS[tool]
  if (field) {
    const path = (input as Record<string, unknown>)[field]
    if (typeof path !== 'string') return false
    touch(path)
    return true
  }
  if (tool !== 'Bash' || root === undefined) return false
  const now = await statusLines($)
  const changed = [...now].filter(line => !status.has(line))
  for (const line of changed) touch(`${root}/${line.slice(3)}`)
  status = now
  // A Bash call may also have committed: the Commits list is read when the pane draws.
  return changed.length > 0 || /\bgit\b/.test(String((input as { command?: unknown }).command ?? ''))
}

function label(path: string): string {
  return root !== undefined && path.startsWith(`${root}/`) ? path.slice(root.length + 1) : path
}

async function fileDiff($: EngineInterface, path: string): Promise<string | undefined> {
  if (root === undefined) return undefined
  if ((await git($, 'ls-files', '--error-unmatch', path)) !== undefined) return git($, 'diff', 'HEAD', '--', path)
  const text = await $.fs.read(path).catch(() => undefined)
  if (text === undefined) return undefined
  const lines = text.replace(/\n$/, '').split('\n')
  return `@@ -0,0 +1,${lines.length} @@\n${lines.map(l => `+${l}`).join('\n')}\n`
}

// One section per file of a commit's patch, split at its "diff --git a/<path> b/<path>" headers.
function perFile(patch: string): { path: string; diff: string }[] {
  return patch
    .split(/^(?=diff --git )/m)
    .filter(Boolean)
    .map(diff => ({ path: /^diff --git a\/(\S+) /.exec(diff)?.[1] ?? '', diff }))
}

// List keys: a to z without the action keys (h back, o open, r refresh). Items past the last have no key.
const LETTERS = [...'abcdefgijklmnpqstuvwxyz']

export function lettered(i: number, label: string): { label: string; hotkey?: string } {
  const hotkey = LETTERS[i]
  return hotkey ? { label: `${hotkey} ${label}`, hotkey } : { label }
}

export async function renderChanges($: EngineInterface, e: RenderInput): Promise<RenderElement[]> {
  const { Box, Button, Code, Text } = $.ui.resolve(e)
  const pick = (next: Selected) => () => {
    selected = next
    void $.ui.invalidate('ui.render')
  }
  const out: RenderElement[] = [Text({ bold: true, children: ['Files'] })]
  if (files.length === 0) out.push(Text({ dimColor: true, children: ['No changes yet.'] }))
  files.forEach((path, i) => {
    const onPress = pick({ kind: 'file', path })
    out.push(Button({ key: `file-${i}`, ...lettered(i, label(path)), plain: true, onPress }))
  })
  if (root === undefined) {
    out.push(Text({ dimColor: true, children: ['Diffs and commits need a git repository.'] }))
    return out
  }
  // Local branches only: remote refs would list commits a pull brought in.
  const log = (await git($, 'log', '--branches', `--since=${startedAt}`, '--format=%h%x09%s')) ?? ''
  const commits = log.split('\n').filter(Boolean).map(line => line.split('\t') as [string, string])
  out.push(Text({ children: [' '] }), Text({ bold: true, children: ['Commits'] }))
  if (commits.length === 0) out.push(Text({ dimColor: true, children: ['No commits yet.'] }))
  commits.forEach(([hash, subject], i) => {
    const onPress = pick({ kind: 'commit', hash })
    out.push(Button({ key: `commit-${hash}`, ...lettered(files.length + i, `${hash} ${subject}`), plain: true, onPress }))
  })
  if (selected === undefined) return out
  out.push(Text({ children: [' '] }))
  if (selected.kind === 'file') {
    const diff = await fileDiff($, selected.path)
    out.push(Text({ bold: true, children: [label(selected.path)] }))
    out.push(diff ? Code({ format: 'diff', path: selected.path, source: diff }) : Text({ children: ['No changes.'] }))
    return out
  }
  const patch = (await git($, 'show', '--format=', selected.hash)) ?? ''
  for (const { path, diff } of perFile(patch)) {
    const header = Text({ bold: true, children: [path] })
    out.push(Box({ flexDirection: 'column', children: [header, Code({ format: 'diff', path, source: diff })] }))
  }
  return out
}
