import type { EngineInterface, RenderElement, RenderInput } from 'claude-code'

import { currentBranch, repoRoot } from './changes'
import { cliReason, drop, entryElements, fetchOnce, firstLine, json, run } from './cli'
import type { Entry, Fetch, Ran } from './cli'
import { prFor, refreshPr } from './pr'

export type Ref = { kind: 'github'; number: number; url?: string } | { kind: 'linear'; id: string }

export const REF_FORMS = 'RAP-123, #42, 42, or a GitHub or Linear issue URL'

export function parseRef(text: string): Ref | undefined {
  const ref = text.trim()
  const number = /^#?(\d+)$/.exec(ref)
  if (number) return { kind: 'github', number: Number(number[1]) }
  // Linear branch names are lowercase; ids are uppercase.
  if (/^[a-z][a-z0-9]*-\d+$/i.test(ref)) return { kind: 'linear', id: ref.toUpperCase() }
  // A link copied from a comment carries a #fragment or a ?query: the issue's URL stops before it.
  const github = /^(https:\/\/github\.com\/[^/]+\/[^/]+\/issues\/(\d+))\/?(?:[?#].*)?$/.exec(ref)
  if (github) return { kind: 'github', number: Number(github[2]), url: github[1] }
  const linear = /^https:\/\/linear\.app\/[^/]+\/issue\/([a-z][a-z0-9]*-\d+)(?:[/?#]|$)/i.exec(ref)
  if (linear) return { kind: 'linear', id: linear[1]!.toUpperCase() }
  return undefined
}

type Issue = { id: string; title: string; state: string; url: string; body: string; comments: Entry[] }
type IssueLoad = { issue: Issue } | { reason: string }

type GhIssue = {
  number: number
  title: string
  state: string
  url: string
  body?: string
  comments?: { author?: { login?: string } | null; body?: string; createdAt?: string }[]
}
type LinearIssue = { identifier: string; title: string; state?: { name?: string }; url: string; description?: string }
type LinearComments = {
  comments?: { nodes?: { body?: string; createdAt?: string; user?: { name?: string } | null }[] }
}

// The issue Raph named with /kaizen show issue <ref>: it wins until he names another.
let named: Ref | undefined

export function nameIssue(ref: Ref): void {
  named = ref
}

const label = (ref: Ref) => (ref.kind === 'github' ? `#${ref.number}` : ref.id)

async function loadGithub($: EngineInterface, ref: Ref & { kind: 'github' }): Promise<IssueLoad> {
  const fields = 'number,title,state,url,body,comments'
  const ran = await run($, ['gh', 'issue', 'view', ref.url ?? String(ref.number), '--json', fields])
  const failed = failure('gh', ran, `GitHub issue ${label(ref)}`)
  if (failed) return failed
  const gh = json<GhIssue>(ran)
  if (!gh) return { reason: 'gh printed something kaizen cannot read.' }
  const comments = (gh.comments ?? []).map(c => ({
    author: c.author?.login ?? 'unknown',
    date: c.createdAt ?? '',
    body: c.body ?? '',
  }))
  const state = gh.state.toLowerCase()
  return { issue: { id: `#${gh.number}`, title: gh.title, state, url: gh.url, body: gh.body ?? '', comments } }
}

async function loadLinear($: EngineInterface, id: string): Promise<IssueLoad> {
  const [got, listed] = await Promise.all([
    run($, ['linear-cli', 'issues', 'get', id, '--output', 'json']),
    run($, ['linear-cli', 'comments', 'list', id, '--output', 'json']),
  ])
  const failed = failure('linear-cli', got, `Linear issue ${id}`)
  if (failed) return failed
  const issue = json<LinearIssue>(got)
  if (!issue) return { reason: 'linear-cli printed something kaizen cannot read.' }
  const nodes = json<LinearComments>(listed)?.comments?.nodes ?? []
  const comments = nodes.map(c => ({ author: c.user?.name ?? 'unknown', date: c.createdAt ?? '', body: c.body ?? '' }))
  const { identifier, title, url, description } = issue
  return { issue: { id: identifier, title, state: issue.state?.name ?? '', url, body: description ?? '', comments } }
}

function failure(cli: 'gh' | 'linear-cli', ran: Ran, what: string): IssueLoad | undefined {
  if (ran.exitCode === 0) return undefined
  const reason = cliReason(cli, ran)
  if (reason) return { reason }
  if (/could not resolve|not found/i.test(ran.stderr)) return { reason: `${what} not found.` }
  return { reason: `${cli} failed: ${firstLine(ran.stderr)}` }
}

// The issue order: the named one, else the first the PR closes, else the branch's.
async function choose($: EngineInterface, branch: string): Promise<Ref | undefined> {
  if (named) return named
  const pr = await prFor($, branch).promise
  const closing = pr && 'pr' in pr ? pr.pr.closing[0] : undefined
  if (closing) return { kind: 'github', number: closing.number, url: closing.url }
  const context = json<{ found?: boolean; issue_id?: string }>(
    await run($, ['linear-cli', 'context', '--output', 'json']),
  )
  if (context?.found === true && context.issue_id) return { kind: 'linear', id: context.issue_id }
  const number = /^(\d+)(?:[-_/]|$)/.exec(branch)
  return number ? { kind: 'github', number: Number(number[1]) } : undefined
}

async function loadIssue($: EngineInterface, branch: string): Promise<IssueLoad> {
  const ref = await choose($, branch)
  if (ref === undefined)
    return { reason: `No issue found for branch ${branch}: \`/kaizen show issue <ref>\` names one.` }
  return ref.kind === 'github' ? loadGithub($, ref) : loadLinear($, ref.id)
}

const fetched: Fetch<IssueLoad> = {}

// The issue may come from the PR's closing references: fetch both again.
export function refreshIssue(): void {
  refreshPr()
  drop(fetched)
}

export async function renderIssue($: EngineInterface, e: RenderInput): Promise<RenderElement[]> {
  const { Markdown, Text } = $.ui.resolve(e)
  const line = (text: string) => [Text({ dimColor: true, children: [text] })]
  const branch = repoRoot() === undefined ? '' : ((await currentBranch($)) ?? '')
  if (named === undefined && branch === '')
    return line('Finding an issue needs a git branch: `/kaizen show issue <ref>`.')
  const key = `${branch}|${JSON.stringify(named ?? null)}`
  const { value } = fetchOnce(
    fetched,
    key,
    () => loadIssue($, branch),
    () => void $.ui.invalidate('ui.render'),
  )
  if (value === undefined) return line('Loading…')
  if ('reason' in value) return line(value.reason)
  const { issue } = value
  const out: RenderElement[] = [
    Text({ bold: true, children: [`${issue.id} ${issue.title}`] }),
    Text({ dimColor: true, children: [`${issue.state} · ${issue.url}`] }),
  ]
  if (issue.body.trim()) out.push(Text({ children: [' '] }), Markdown({ text: issue.body }))
  if (issue.comments.length > 0) {
    out.push(Text({ children: [' '] }), Text({ bold: true, children: ['Comments'] }))
    out.push(...entryElements($, e, issue.comments))
  }
  return out
}
