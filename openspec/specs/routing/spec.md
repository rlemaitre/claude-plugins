# routing Specification

## Purpose

Decide, for each request, whether it is a whole task that deserves a kaizen workflow, and propose that workflow
without starting it unasked.

## Requirements

### Requirement: Propose a workflow for a whole task

When a request is a whole task (build, fix, review, a chore, a document, an idea to explore), kaizen SHALL name its
type and workflow in one line and wait for Raph's OK before changing anything.

#### Scenario: A bug report

- **WHEN** Raph reports that a function returns a wrong value and asks to look at it
- **THEN** the reply names it a fix and proposes the fix workflow
- **AND** no file is edited before Raph agrees

### Requirement: Leave questions and small edits alone

A question or a one-line edit SHALL get its answer directly, with no workflow proposal.

#### Scenario: A question

- **WHEN** Raph asks what a git command does
- **THEN** the reply answers it and proposes no workflow

### Requirement: Explicit routing

When Raph names the type, with `/kaizen:<type>` or in words ("this is a fix"), kaizen SHALL start that workflow
without proposing it first. Starting a workflow SHALL begin with loading its skill, also when Raph OKs a proposed
workflow; naming a workflow does not start it.

#### Scenario: The fix command

- **WHEN** Raph types `/kaizen:fix` followed by a problem
- **THEN** the fix workflow starts at its first step

#### Scenario: A proposal Raph accepts

- **GIVEN** kaizen named a create task and proposed the create workflow
- **WHEN** Raph answers with his OK
- **THEN** the first action is loading the `kaizen:create` skill, before any plan or edit

### Requirement: Switch only with Raph's OK

When a task turns out to be another type, kaizen SHALL propose the switch and never switch silently.

#### Scenario: A fix that needs a redesign

- **WHEN** the root cause of a fix calls for redesigning a component
- **THEN** kaizen proposes switching to create and waits for Raph's answer

### Requirement: Name the type when a small request grows

When a request that went straight through as a question or a one-line edit turns out to need more, kaizen SHALL name
the task's type in the reply that says so, before asking how to proceed.

#### Scenario: A link with nowhere to point

- **WHEN** a request to fix a link finds that the target page does not exist
- **THEN** the reply says this is now a create task (or another named type) before asking which way to go

### Requirement: Types with and without a workflow

Fix, create (code and configuration) and review (of Raph's own work) SHALL have workflows. For a type kaizen has no
workflow for yet, kaizen SHALL say so and work as it would without kaizen.

#### Scenario: A build request

- **WHEN** Raph asks to add a new command to a project
- **THEN** the reply names it a create and proposes the create workflow
- **AND** no file is edited before Raph agrees

#### Scenario: A review request for Raph's own branch

- **WHEN** Raph asks to review his current branch
- **THEN** the reply names it a review and proposes the review workflow

#### Scenario: A review of someone else's PR

- **WHEN** Raph asks to review a colleague's PR
- **THEN** the reply says kaizen has no workflow for it yet and proceeds as usual
