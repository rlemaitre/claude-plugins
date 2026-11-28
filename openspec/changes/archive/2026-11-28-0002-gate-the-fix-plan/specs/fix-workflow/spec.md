## ADDED Requirements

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
