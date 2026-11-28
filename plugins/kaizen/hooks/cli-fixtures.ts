// Trimmed outputs of real gh and linear-cli calls (gh 2.x, linear-cli 0.3.28), for the PR and Issue tab tests.

export const PR = {
  number: 12,
  title: 'feat: add the PR tab',
  state: 'OPEN',
  isDraft: false,
  url: 'https://github.com/octo/repo/pull/12',
  body: 'Adds the **PR** tab.',
  statusCheckRollup: [
    { __typename: 'CheckRun', name: 'lint', status: 'COMPLETED', conclusion: 'SUCCESS' },
    { __typename: 'CheckRun', name: 'test', status: 'COMPLETED', conclusion: 'FAILURE' },
    { __typename: 'StatusContext', context: 'deploy/preview', state: 'PENDING' },
  ],
  reviews: [
    {
      author: { login: 'reviewer' },
      state: 'CHANGES_REQUESTED',
      body: 'Please split this.',
      submittedAt: '2026-11-24T10:00:00Z',
    },
    { author: { login: 'bot' }, state: 'COMMENTED', body: '', submittedAt: '2026-11-22T10:00:00Z' },
  ],
  comments: [{ author: { login: 'octo' }, body: 'First comment.', createdAt: '2026-11-23T10:00:00Z' }],
  closingIssuesReferences: [
    {
      number: 42,
      url: 'https://github.com/octo/repo/issues/42',
      repository: { name: 'repo', owner: { login: 'octo' } },
    },
  ],
}

export const GH_ISSUE = {
  number: 42,
  title: 'Login fails',
  state: 'OPEN',
  url: 'https://github.com/octo/repo/issues/42',
  body: 'Steps to reproduce.',
  comments: [
    { author: { login: 'octo' }, body: 'Older comment.', createdAt: '2026-11-20T10:00:00Z' },
    { author: { login: 'reviewer' }, body: 'Newer comment.', createdAt: '2026-11-21T10:00:00Z' },
  ],
}

export const LINEAR_ISSUE = {
  identifier: 'RAP-123',
  title: 'Fix login',
  state: { name: 'In Progress' },
  url: 'https://linear.app/ws/issue/RAP-123/fix-login',
  description: 'The login form loses the session.',
}

export const LINEAR_COMMENTS = {
  identifier: 'RAP-123',
  title: 'Fix login',
  comments: {
    nodes: [
      { id: 'c1', body: 'Older note.', createdAt: '2026-11-20T10:00:00Z', user: { name: 'Raph' }, parent: null },
      { id: 'c2', body: 'Newer note.', createdAt: '2026-11-21T10:00:00Z', user: { name: 'Sam' }, parent: null },
    ],
  },
}

export const LINEAR_CONTEXT_FOUND = {
  branch: 'rap-123-fix-login',
  found: true,
  issue: { identifier: 'RAP-123', title: 'Fix login', state: { name: 'In Progress' } },
  issue_id: 'RAP-123',
}

// linear-cli guesses an id from any branch name, and says found: false.
export const LINEAR_CONTEXT_NONE = { branch: 'wip', found: false, issue_id: 'WIP' }

// Failures: [exit code, stderr] as the CLIs print them.
export const GH_NO_PR = [1, 'no pull requests found for branch "wip"'] as const
export const GH_SIGNED_OUT = [4, 'To get started with GitHub CLI, please run:  gh auth login'] as const
export const GH_NO_ISSUE = [
  1,
  'GraphQL: Could not resolve to an issue or pull request with the number of 99999.',
] as const
export const NOT_INSTALLED = [127, 'sh: gh: command not found'] as const
export const LINEAR_SIGNED_OUT = [
  1,
  '{"code":1,"error":true,"message":"No workspace selected. Run: linear config workspace-add <name> or set LINEAR_CLI_PROFILE"}',
] as const
export const LINEAR_NO_ISSUE = [
  2,
  '{"code":2,"error":true,"message":"GraphQL error","details":[{"message":"Entity not found: Issue"}]}',
] as const
