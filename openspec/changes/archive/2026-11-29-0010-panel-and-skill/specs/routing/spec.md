## MODIFIED Requirements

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
