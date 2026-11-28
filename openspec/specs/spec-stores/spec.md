# spec-stores Specification

## Purpose

Keep a project's specs and changes in its repo by default, and somewhere private to the project when the repo must not
carry them, without the repo needing any file for it.

## Requirements

### Requirement: In the repo by default

When the repo has an `openspec/` folder, kaizen SHALL read and write its specs and changes there.

#### Scenario: A repo with OpenSpec

- **WHEN** kaizen creates a change in a repo that has `openspec/`
- **THEN** the change is created under that folder

### Requirement: The project's own store

When the repo has no `openspec/` and the project's `02_notes/openspec/` exists, kaizen SHALL use that store, named
after the project folder, for every OpenSpec command.

#### Scenario: A work repo that keeps specs out

- **GIVEN** a project folder `03_projects/acme/` with `repo/` and `02_notes/openspec/`, and no `repo/openspec/`
- **WHEN** kaizen creates a change from inside `repo/`
- **THEN** the change is created in `02_notes/openspec/` and nothing is written under `repo/`

### Requirement: Neither

When the repo has no `openspec/` and the project has no store, kaizen SHALL ask Raph where the specs go before creating
anything.

#### Scenario: A new project

- **WHEN** kaizen would create a change in a repo with no `openspec/` and no project store
- **THEN** it asks whether to initialize `openspec/` in the repo or a store in `02_notes/openspec/`
