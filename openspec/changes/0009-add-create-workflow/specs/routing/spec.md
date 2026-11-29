## MODIFIED Requirements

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
