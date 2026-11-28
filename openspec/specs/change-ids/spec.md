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
