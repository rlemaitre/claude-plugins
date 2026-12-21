# change-ids Specification

## Purpose

Name each OpenSpec change kaizen creates so that changes, active or archived, can be found and ordered even when
several land on the same day.

## Requirements

### Requirement: Sequence-numbered change ids

kaizen SHALL name each change it creates `NNNN-<slug>`: a four-digit number one higher than the highest number among
the project's changes, active or archived, followed by a kebab-case slug.

#### Scenario: The next id

- **GIVEN** a project whose changes are `0001-a` (archived as `2026-11-28-0001-a`) and `0002-b` (active)
- **WHEN** kaizen creates a change with the slug `c`
- **THEN** its id is `0003-c`

#### Scenario: The first change

- **GIVEN** a project with no change
- **WHEN** kaizen creates a change with the slug `a`
- **THEN** its id is `0001-a`

### Requirement: Numbers are never reused

A number SHALL NOT be reused, even after its change is archived or deleted from the active changes.

#### Scenario: After an archive

- **GIVEN** `0001-a` is archived and no change is active
- **WHEN** kaizen creates the next change
- **THEN** its number is `0002`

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
