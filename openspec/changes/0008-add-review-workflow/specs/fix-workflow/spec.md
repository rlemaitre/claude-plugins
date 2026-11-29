## MODIFIED Requirements

### Requirement: Done

A fix SHALL be done only when its failing test passes and the project file's Done holds, and SHALL then propose the
review workflow on the fix's branch.

#### Scenario: Done checked

- **WHEN** the fix's test passes but the project file's Done is not met
- **THEN** the workflow is not reported as done

#### Scenario: Review after the fix

- **WHEN** the fix is done
- **THEN** the reply proposes `/kaizen:review`
