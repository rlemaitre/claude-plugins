## ADDED Requirements

### Requirement: Name the type when a small request grows

When a request that went straight through as a question or a one-line edit turns out to need more, kaizen SHALL name
the task's type in the reply that says so, before asking how to proceed.

#### Scenario: A link with nowhere to point

- **WHEN** a request to fix a link finds that the target page does not exist
- **THEN** the reply says this is now a create task (or another named type) before asking which way to go
