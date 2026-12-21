## ADDED Requirements

### Requirement: Created ids are checked

`kaizen-openspec new change <id>` SHALL create the change only when `<id>` is the id `kaizen-change-id` returns for its
slug, and SHALL otherwise exit 2 with a message naming the expected id.

#### Scenario: The expected id

- **GIVEN** a project whose highest change number is `0002`
- **WHEN** `kaizen-openspec new change 0003-c` runs
- **THEN** the change is created

#### Scenario: A number already taken in the archive

- **GIVEN** a project with `2026-12-09-0003-a` archived and `0002-b` active
- **WHEN** `kaizen-openspec new change 0003-c` runs
- **THEN** it exits 2, names `0004-c`, and creates nothing

#### Scenario: No number

- **WHEN** `kaizen-openspec new change add-login` runs
- **THEN** it exits 2 and creates nothing
