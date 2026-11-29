## ADDED Requirements

### Requirement: Going back

The Docs tab SHALL keep, for the session, the documents shown before the current one, and `h` SHALL show the previous
one. The `h back` action SHALL be drawn only when there is a document to go back to.

#### Scenario: Back to the plan

- **GIVEN** Claude showed `plan.md`, then `report.md`
- **WHEN** Raph presses `h`
- **THEN** the tab shows `plan.md`, and `h back` is no longer drawn

#### Scenario: The first document

- **WHEN** Claude shows a document for the first time in the session
- **THEN** the actions row has no `h back`
