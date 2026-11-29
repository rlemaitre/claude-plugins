## ADDED Requirements

### Requirement: Types with and without a workflow

Fix and review (of Raph's own work) SHALL have workflows. For a type kaizen has no workflow for yet, kaizen SHALL say
so and work as it would without kaizen.

#### Scenario: A review request for Raph's own branch

- **WHEN** Raph asks to review his current branch
- **THEN** the reply names it a review and proposes the review workflow

#### Scenario: A review of someone else's PR

- **WHEN** Raph asks to review a colleague's PR
- **THEN** the reply says kaizen has no workflow for it yet and proceeds as usual

## REMOVED Requirements

### Requirement: Types without a workflow yet

**Reason**: review now has a workflow, so its scenario no longer holds.

**Migration**: replaced by "Types with and without a workflow".
