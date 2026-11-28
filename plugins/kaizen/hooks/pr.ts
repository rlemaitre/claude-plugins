import type { EngineInterface, RenderElement, RenderInput } from 'claude-code'

import { currentBranch, repoRoot } from './changes'
import { cliReason, drop, entryElements, fetchOnce, firstLine, json, run } from './cli'
import type { Entry, Fetch } from './cli'

type Result = 'failed' | 'running' | 'passed' | 'skipped'
const ORDER: Result[] = ['failed', 'running', 'passed', 'skipped']
const MARK: Record<Result, string> = { failed: '✗', running: '…', passed: '✓', skipped: '–' }

const VERDICT: Record<string, string> = {
  APPROVED: 'approved',
  CHANGES_REQUESTED: 'changes requested',
  COMMENTED: 'commented',
  DISMISSED: 'dismissed',
}

export type ClosingIssue = { number: number; url: string }

export type Pr = {
  number: number
  title: string
  state: string
  url: string
  body: string
  checks: { name: string; result: Result }[]
  conversation: Entry[]
  closing: ClosingIssue[]
}

export type PrLoad = { pr: Pr } | { reason: string }

type GhCheck = {
  __typename?: string
  name?: string
  context?: string
  status?: string
  conclusion?: string
  state?: string
}
type GhAuthor = { author?: { login?: string } | null; body?: string }
type GhPr = {
  number: number
  title: string
  state: string
  isDraft?: boolean
  url: string
  body?: string
  statusCheckRollup?: GhCheck[]
  reviews?: (GhAuthor & { state?: string; submittedAt?: string })[]
  comments?: (GhAuthor & { createdAt?: string })[]
  closingIssuesReferences?: ClosingIssue[]
}

const FIELDS = 'number,title,state,isDraft,url,body,statusCheckRollup,reviews,comments,closingIssuesReferences'

function checkResult(c: GhCheck): Result {
  if (c.__typename === 'StatusContext') {
    if (c.state === 'SUCCESS') return 'passed'
    return c.state === 'PENDING' || c.state === 'EXPECTED' ? 'running' : 'failed'
  }
  if (c.status !== 'COMPLETED') return 'running'
  if (c.conclusion === 'SUCCESS') return 'passed'
  return c.conclusion === 'SKIPPED' || c.conclusion === 'NEUTRAL' ? 'skipped' : 'failed'
}

function toPr(gh: GhPr): Pr {
  const state = gh.state === 'OPEN' && gh.isDraft ? 'draft' : gh.state.toLowerCase()
  const checks = (gh.statusCheckRollup ?? [])
    .map(c => ({ name: c.name ?? c.context ?? '?', result: checkResult(c) }))
    .sort((a, b) => ORDER.indexOf(a.result) - ORDER.indexOf(b.result))
  const author = (a: GhAuthor) => a.author?.login ?? 'unknown'
  const conversation: Entry[] = [
    ...(gh.reviews ?? []).map(r => ({
      author: author(r),
      date: r.submittedAt ?? '',
      verdict: VERDICT[r.state ?? ''] ?? r.state?.toLowerCase(),
      body: r.body ?? '',
    })),
    ...(gh.comments ?? []).map(c => ({ author: author(c), date: c.createdAt ?? '', body: c.body ?? '' })),
  ]
  return {
    number: gh.number,
    title: gh.title,
    state,
    url: gh.url,
    body: gh.body ?? '',
    checks,
    conversation,
    closing: gh.closingIssuesReferences ?? [],
  }
}

async function loadPr($: EngineInterface, branch: string): Promise<PrLoad> {
  const ran = await run($, ['gh', 'pr', 'view', '--json', FIELDS])
  const reason = cliReason('gh', ran)
  if (reason) return { reason }
  if (ran.exitCode !== 0) {
    if (/no pull requests? found/i.test(ran.stderr)) return { reason: `No pull request for branch ${branch}.` }
    return { reason: `gh failed: ${firstLine(ran.stderr)}` }
  }
  const gh = json<GhPr>(ran)
  return gh ? { pr: toPr(gh) } : { reason: 'gh printed something kaizen cannot read.' }
}

const fetched: Fetch<PrLoad> = {}

// The current branch's PR, fetched once per branch; the Issue tab reads its closing issues from here.
export function prFor($: EngineInterface, branch: string): Fetch<PrLoad> {
  return fetchOnce(
    fetched,
    branch,
    () => loadPr($, branch),
    () => void $.ui.invalidate('ui.render'),
  )
}

export function refreshPr(): void {
  drop(fetched)
}

export async function renderPr($: EngineInterface, e: RenderInput): Promise<RenderElement[]> {
  const { Markdown, Text } = $.ui.resolve(e)
  const line = (text: string) => [Text({ dimColor: true, children: [text] })]
  if (repoRoot() === undefined) return line('Pull requests need a git repository.')
  const branch = await currentBranch($)
  if (branch === undefined) return line('No branch checked out.')
  const { value } = prFor($, branch)
  if (value === undefined) return line('Loading…')
  if ('reason' in value) return line(value.reason)
  const { pr } = value
  const out: RenderElement[] = [
    Text({ bold: true, children: [`#${pr.number} ${pr.title}`] }),
    Text({ dimColor: true, children: [`${pr.state} · ${pr.url}`] }),
  ]
  if (pr.body.trim()) out.push(Text({ children: [' '] }), Markdown({ text: pr.body }))
  if (pr.checks.length > 0) {
    out.push(Text({ children: [' '] }), Text({ bold: true, children: ['Checks'] }))
    for (const c of pr.checks) out.push(Text({ children: [`${MARK[c.result]} ${c.name} ${c.result}`] }))
  }
  if (pr.conversation.length > 0) {
    out.push(Text({ children: [' '] }), Text({ bold: true, children: ['Conversation'] }))
    out.push(...entryElements($, e, pr.conversation))
  }
  return out
}
