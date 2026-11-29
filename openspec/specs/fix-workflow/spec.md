# fix-workflow Specification

## Purpose

Fix a problem in an existing project the same careful way each time: prove it, find why, choose with Raph between a
workaround and a proper fix, and ship the fix with its test.

## Requirements

### Requirement: Read the context first

The fix workflow SHALL start by reading the project files and, when given, the issue or error event (through its CLI
first), before reproducing.

#### Scenario: A Sentry issue

- **WHEN** a fix starts from a Sentry issue
- **THEN** the issue's error and stack trace are read before any code is changed

### Requirement: Reproduce before fixing

On a code project, the fix workflow SHALL write a test that fails because of the problem, in the package that changed,
and run it to show it fail, before changing the code under test.

#### Scenario: A wrong return value

- **WHEN** a function is reported to return a wrong value
- **THEN** a test asserting the right value is written and run, and it fails
- **AND** the function's file is not edited before that run

### Requirement: Never fix a guess

When the problem does not reproduce, the fix workflow SHALL say what was tried and ask Raph, without changing code.

#### Scenario: A crash that does not happen

- **WHEN** a reported crash cannot be triggered
- **THEN** the reply lists what was tried and asks Raph for more, and no source file is edited

### Requirement: Find the root cause

The fix workflow SHALL trace the symptom to the first wrong state, one hypothesis at a time with evidence, and after
three failed hypotheses on one premise SHALL question that premise with Raph.

#### Scenario: A root cause named

- **WHEN** the failing test has been shown to fail
- **THEN** the reply names the root cause and the evidence for it

### Requirement: Choose between a workaround and a proper fix

Before implementing, the fix workflow SHALL show a workaround and a proper fix (what each changes, risk, time), say
which urgency and complexity favour, recommend one, and let Raph choose.

#### Scenario: Two options offered

- **WHEN** the root cause is known
- **THEN** the reply offers a workaround and a proper fix with a recommendation, and waits for Raph's choice

### Requirement: A workaround leaves a trace

A chosen workaround SHALL leave a `shortcut: <limit>, <when to upgrade>` comment where it applies, or a task in the
project's tracker.

#### Scenario: A workaround chosen

- **WHEN** Raph picks the workaround
- **THEN** the change carries a `shortcut:` comment or a tracker task describing its limit

### Requirement: The failing test lands first

The fix workflow SHALL commit the failing test before the fix, even when the fix touches files the test does not
cover, and SHALL run the checks of the package that changed.

#### Scenario: History of a fix

- **WHEN** the fix is committed
- **THEN** the commit adding the failing test comes before the commit that makes it pass

### Requirement: Done

A fix SHALL be done only when its failing test passes and the project file's Done holds, and SHALL then propose the
review workflow on the fix's branch.

#### Scenario: Done checked

- **WHEN** the fix's test passes but the project file's Done is not met
- **THEN** the workflow is not reported as done

#### Scenario: Review after the fix

- **WHEN** the fix is done
- **THEN** the reply proposes `/kaizen:review`

### Requirement: Record the plan

Unless the fix is a one-line edit, the fix workflow SHALL record the fix as an OpenSpec change (the problem, the root
cause, the chosen option, the tasks) before changing code.

#### Scenario: A fix bigger than one line

- **WHEN** Raph has chosen an option whose change spans more than one line
- **THEN** an OpenSpec change for it exists before any source or test file is edited

### Requirement: Approve the plan before implementing

The fix workflow SHALL show the recorded change to Raph and change no file outside the change until he approves it.

#### Scenario: Waiting for approval

- **WHEN** the change is recorded
- **THEN** the reply shows it, asks for approval, and no source or test file is edited in that turn

#### Scenario: A one-line fix

- **WHEN** the chosen option is a one-line edit
- **THEN** no change is recorded and the edit follows Raph's choice without a separate approval

### Requirement: Re-check the type after the choice

After Raph's choice, when the chosen option is new work rather than a correction (a new page, a new feature), the fix
workflow SHALL propose switching to create and wait for Raph's answer before anything else.

#### Scenario: A link fix that needs a new page

- **WHEN** Raph chooses to create a missing page so a link can point to it
- **THEN** the reply proposes switching to create, and no file is edited
