## Purpose

Let Raph see, at any moment, which files the session changed and how, without leaving the conversation.

## ADDED Requirements

### Requirement: The files the session changed

The Changes tab SHALL list every file this session's edits and writes touched, and the files a shell command changed
in the repo, newest first.

#### Scenario: An edit and a script

- **WHEN** Claude edits `a.ts` and a shell command rewrites `b.json` during the session
- **THEN** the Changes tab lists `b.json` and `a.ts`

### Requirement: A file's diff

Choosing a file in the list SHALL show its diff against the last commit, with added and removed lines marked; a new
file shows all its lines as added.

#### Scenario: Reading a diff

- **WHEN** Raph chooses `a.ts` in the list
- **THEN** the tab shows `a.ts`'s diff with its changed lines marked

### Requirement: Outside git

Outside a git repository, the Changes tab SHALL still list the files the session's edits and writes touched, and say
that diffs need git.

#### Scenario: A plain folder

- **WHEN** Claude edits a file in a folder that is not a git repository
- **THEN** the tab lists the file and says diffs need a git repository
