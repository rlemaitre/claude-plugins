# project-file Specification

## Purpose

Let each repo, and each package of a monorepo, say what ready, done, its issue tracker and deploy mean, in one small
file that kaizen reads before a workflow starts.

## Requirements

### Requirement: The project file

A project file SHALL be `.claude/kaizen.md`, a Markdown file with any of the sections `## Ready`, `## Done`,
`## Tracker` and `## Deploy`.

#### Scenario: A repo with a project file

- **GIVEN** a repo whose `.claude/kaizen.md` has a `## Done` section
- **WHEN** a workflow reads the project file
- **THEN** that section's text is part of what the workflow treats as done

### Requirement: Nearest up the tree, root first

kaizen SHALL read every project file from the repo root down to the working directory, root first, each preceded by
its path relative to the root.

#### Scenario: A package of a monorepo

- **GIVEN** project files at the root and in `packages/api/`
- **WHEN** they are read from `packages/api/src/`
- **THEN** the root's comes first, then `packages/api/`'s

### Requirement: A sibling package is never read

kaizen SHALL NOT read a project file from a directory that is not an ancestor of the working directory.

#### Scenario: Two packages

- **GIVEN** project files in `packages/api/` and `packages/web/`
- **WHEN** they are read from `packages/api/src/`
- **THEN** `packages/web/`'s file is not part of the result

### Requirement: No project file

When no project file exists, kaizen SHALL read nothing and the harness defaults SHALL apply.

#### Scenario: A repo without one

- **WHEN** the project files are read in a repo that has none
- **THEN** the result is empty and nothing fails

### Requirement: Outside a git repository

Outside a git repository, kaizen SHALL read only the working directory's own project file, never walking further up.

#### Scenario: A plain folder

- **GIVEN** a folder outside git with its own project file, inside a parent folder that has one too
- **WHEN** the project files are read there
- **THEN** only the folder's own file is read
