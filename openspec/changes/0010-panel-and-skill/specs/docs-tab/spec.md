## ADDED Requirements

### Requirement: Files of an OpenSpec change

When the shown document is inside an OpenSpec change (`openspec/changes/<id>/`) that holds more than one Markdown file,
the Docs tab SHALL list that change's Markdown files (proposal, design, tasks, spec deltas) and show the one Raph
picks, marking the current file.

#### Scenario: Reading a change

- **WHEN** Claude shows a change's `design.md`
- **THEN** the tab lists the change's other Markdown files, and pressing one shows it

#### Scenario: A document outside a change

- **WHEN** Claude shows a Markdown file that is not in an OpenSpec change
- **THEN** the tab lists no other files
