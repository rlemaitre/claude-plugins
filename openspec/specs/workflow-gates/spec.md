# workflow-gates Specification

## Purpose

Keep a workflow's gates, the points where Raph decides, the same in every session, whatever its permission mode.

## Requirements

### Requirement: Gates hold in auto mode

A gate that waits for Raph's choice or approval SHALL wait in every permission mode; auto mode, or any mode that skips
permission prompts, SHALL NOT be read as consent to pass a gate.

#### Scenario: Auto mode at the approval gate

- **WHEN** a workflow reaches a gate in a session in auto mode
- **THEN** the reply asks Raph and the workflow stops until he answers
