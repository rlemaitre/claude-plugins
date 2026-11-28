import type { EngineInterface, RenderElement, RenderInput } from 'claude-code'

export type Part =
  | { kind: 'text'; text: string }
  | { kind: 'image'; src: string; alt: string }
  | { kind: 'mermaid'; source: string }

export type FileKind = 'markdown' | 'image' | 'other'

// Where mise and Homebrew put mmdc and rsvg-convert, for GUI-launched sessions with a bare PATH.
const PATH = 'export PATH="$HOME/.local/share/mise/shims:$PATH:/opt/homebrew/bin:/usr/local/bin"'
const MAX_ROWS = 40

// A Markdown image on its own (![alt](src)) or a fenced Mermaid block.
const PICTURE = /!\[([^\]]*)\]\(([^)\s]+)\)|```mermaid\n([\s\S]*?)\n```/g

export function splitDocument(markdown: string): Part[] {
  const parts: Part[] = []
  let last = 0
  for (const m of markdown.matchAll(PICTURE)) {
    const text = markdown.slice(last, m.index).trim()
    if (text) parts.push({ kind: 'text', text })
    parts.push(m[3] === undefined ? { kind: 'image', src: m[2]!, alt: m[1]! } : { kind: 'mermaid', source: m[3] })
    last = m.index + m[0].length
  }
  const rest = markdown.slice(last).trim()
  if (rest) parts.push({ kind: 'text', text: rest })
  return parts
}

export function kindOf(path: string): FileKind {
  if (/\.(md|markdown)$/i.test(path)) return 'markdown'
  if (/\.(png|svg)$/i.test(path)) return 'image'
  return 'other'
}

function resolve(docPath: string, src: string): string | undefined {
  if (/^[a-z]+:/i.test(src)) return undefined
  if (src.startsWith('/')) return src
  const parts = docPath.split('/').slice(0, -1)
  for (const piece of src.split('/')) {
    if (piece === '..') parts.pop()
    else if (piece !== '.') parts.push(piece)
  }
  return parts.join('/')
}

// PNG width and height live big-endian at bytes 16..24 of the IHDR chunk. Adapted from kitty-image (MIT): NOTICE.md.
function pngSize(png: string): { w: number; h: number } | undefined {
  const head = atob(png.slice(0, 44))
  if (head.slice(1, 4) !== 'PNG') return undefined
  const u32 = (o: number) =>
    ((head.charCodeAt(o) << 24) | (head.charCodeAt(o + 1) << 16) | (head.charCodeAt(o + 2) << 8) |
      head.charCodeAt(o + 3)) >>> 0
  return { w: u32(16), h: u32(20) }
}

const pictures = new Map<string, string | undefined>()

async function convert($: EngineInterface, key: string, argv: string[], stdin?: string): Promise<string | undefined> {
  if (pictures.has(key)) return pictures.get(key)
  let png: string | undefined
  try {
    const ran = await $.process.run(argv, { stdin, timeoutMs: 30_000 })
    png = ran.exitCode === 0 && ran.stdout.trim() ? ran.stdout.replace(/\s+/g, '') : undefined
  } catch {
    png = undefined
  }
  pictures.set(key, png)
  return png
}

async function pngOf($: EngineInterface, path: string): Promise<string | undefined> {
  if (/\.svg$/i.test(path)) {
    return convert($, `svg:${path}`, ['sh', '-c', `${PATH}; rsvg-convert -w 1600 "$1" | base64`, 'sh', path])
  }
  try {
    return (await $.fs.read(path, { as: 'bytes' })).base64
  } catch {
    return undefined
  }
}

function mermaidPng($: EngineInterface, source: string): Promise<string | undefined> {
  const script =
    `${PATH}; f="$(mktemp -t kaizen-mermaid).png"; ` +
    'mmdc -q -i - -o "$f" -b white >/dev/null && base64 <"$f"; s=$?; rm -f "$f"; exit $s'
  return convert($, `mermaid:${source}`, ['sh', '-c', script], source)
}

function picture($: EngineInterface, e: RenderInput, png: string | undefined, alt: string, columns: number) {
  const elements = $.ui.resolve(e)
  const size = png ? pngSize(png) : undefined
  // A surface without Image (the VS Code extension) gets the alt text too.
  if (!png || !size || !('Image' in elements)) return elements.Text({ dimColor: true, children: [`[${alt}]`] })
  const rows = Math.max(1, Math.min(MAX_ROWS, Math.round((columns * size.h) / size.w / 2)))
  return elements.Image({ source: { png }, columns, rows, alt })
}

export async function renderDoc(
  $: EngineInterface,
  e: RenderInput,
  path: string,
  columns: number,
): Promise<RenderElement[]> {
  const { Code, Markdown } = $.ui.resolve(e)
  if (kindOf(path) === 'image') return [picture($, e, await pngOf($, path), path.split('/').pop()!, columns)]
  const parts = splitDocument(await $.fs.read(path))
  const drawn: RenderElement[] = []
  for (const part of parts) {
    if (part.kind === 'text') drawn.push(Markdown({ text: part.text }))
    if (part.kind === 'mermaid') {
      const png = await mermaidPng($, part.source)
      const diagram = png ? picture($, e, png, 'Mermaid diagram', columns) : undefined
      drawn.push(diagram ?? Code({ language: 'mermaid', source: part.source }))
    }
    if (part.kind === 'image') {
      const file = resolve(path, part.src)
      drawn.push(picture($, e, file ? await pngOf($, file) : undefined, part.alt || part.src, columns))
    }
  }
  return drawn
}
