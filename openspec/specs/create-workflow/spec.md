# create-workflow Specification

## Purpose

TBD - created by archiving change 0009-add-create-workflow. Update Purpose after archive.

## Requirements

### Requirement: Read the context first

The create workflow SHALL start by reading the project files, the spec store, the issue when given, and the code the
feature touches or resembles, before designing.

#### Scenario: A feature in an existing project

- **WHEN** Raph runs `/kaizen:create` for a new command in a project
- **THEN** the project file and the code of similar commands are read before any approach is proposed

### Requirement: Code and configuration only

The create workflow SHALL cover new code or configuration. A request to write a document or article SHALL be named a
write task, for which kaizen has no workflow yet.

#### Scenario: A blog post

- **WHEN** Raph asks to create an article
- **THEN** the reply names it a write task, says kaizen has no workflow for it yet, and works as usual

### Requirement: Design with the viewpoints that apply

The create workflow SHALL choose the 1 to 3 viewpoints that apply (design, product, user, engineering), ask all its
questions in one message, and then show 2 or 3 approaches with a recommendation, and wait for Raph's choice.

#### Scenario: Approaches offered

- **WHEN** the questions are answered
- **THEN** the reply offers 2 or 3 approaches with a recommendation and waits for Raph's choice
- **AND** no file is edited

### Requirement: Plan as an OpenSpec change

After the choice, the create workflow SHALL record the work as an OpenSpec change (proposal, spec delta, design,
tasks), split into increments that can ship separately, each task with a success criterion, and SHALL stop until Raph
approves it.

#### Scenario: A plan awaiting approval

- **WHEN** the approach is chosen
- **THEN** the change is written and shown, and no file outside the change is edited before Raph approves

### Requirement: Implement test first, task by task

The create workflow SHALL implement one task at a time: a short plan for a non-trivial task, a failing test run before
the code, commits by concern, and the package's checks after.

#### Scenario: A new function

- **WHEN** a task adds a function
- **THEN** a test for it is written and shown failing before the function is written

### Requirement: Done hands over to review

When the project's Done holds, the create workflow SHALL propose `/kaizen:review` and name the deploy step from the
project file.

#### Scenario: Last task finished

- **WHEN** the last task of the change passes its checks
- **THEN** the reply proposes `/kaizen:review` on the branch and names the project's deploy step
