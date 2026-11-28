import type { EngineInterface, RenderElement, RenderInput } from 'claude-code'

import { repoRoot } from './changes'
import { PATH } from './docs'

export type Ran = { exitCode: number; stdout: string; stderr: string }

// Runs a CLI (gh, linear-cli) in the session's repo, with the PATH a GUI-launched session lacks.
export async function run($: EngineInterface, argv: string[]): Promise<Ran> {
  try {
    const ran = await $.process.run(['sh', '-c', `${PATH}; exec "$@"`, 'sh', ...argv], {
      cwd: repoRoot(),
      timeoutMs: 20_000,
    })
    return { exitCode: ran.exitCode ?? -1, stdout: ran.stdout, stderr: ran.stderr }
  } catch (error) {
    return { exitCode: -1, stdout: '', stderr: String(error) }
  }
}

export function json<T>(ran: Ran): T | undefined {
  try {
    return JSON.parse(ran.stdout) as T
  } catch {
    return undefined
  }
}

// What a failed call means to Raph, or undefined when the caller knows better.
export function cliReason(cli: 'gh' | 'linear-cli', ran: Ran): string | undefined {
  if (ran.exitCode === 127) return `${cli} is not installed.`
  if (cli === 'gh' && ran.exitCode === 4) return 'gh is not signed in: run `gh auth login`.'
  if (cli === 'linear-cli' && /workspace selected|api key|unauthori[sz]ed|authenticat/i.test(ran.stderr)) {
    return 'linear-cli is not signed in: run `linear-cli auth login`.'
  }
  return undefined
}

export function firstLine(text: string): string {
  return text.trim().split('\n')[0] ?? ''
}

// A comment or a review, for the PR and Issue tabs.
export type Entry = { author: string; date: string; verdict?: string; body: string }

export function newestFirst(entries: Entry[]): Entry[] {
  return [...entries].sort((a, b) => b.date.localeCompare(a.date))
}

export function entryElements($: EngineInterface, e: RenderInput, entries: Entry[]): RenderElement[] {
  const { Markdown, Text } = $.ui.resolve(e)
  const out: RenderElement[] = []
  for (const entry of newestFirst(entries)) {
    const head = [entry.author, entry.date.slice(0, 10), entry.verdict].filter(Boolean).join(' · ')
    out.push(Text({ children: [' '] }), Text({ bold: true, children: [head] }))
    if (entry.body.trim()) out.push(Markdown({ text: entry.body }))
  }
  return out
}

// One fetch per key (the branch, plus a named issue), kept until dropped; the draw never waits for it.
// Plain data and callbacks: the engine refuses a module that hands $ to a method.
export type Fetch<T> = { key?: string; promise?: Promise<T>; value?: T }

export function fetchOnce<T>(cache: Fetch<T>, key: string, load: () => Promise<T>, loaded: () => void): Fetch<T> {
  if (cache.key !== key || cache.promise === undefined) {
    const promise = load()
    Object.assign(cache, { key, promise, value: undefined })
    void promise.then(value => {
      if (cache.promise !== promise) return
      cache.value = value
      loaded()
    })
  }
  return cache
}

export function drop<T>(cache: Fetch<T>): void {
  Object.assign(cache, { key: undefined, promise: undefined, value: undefined })
}
