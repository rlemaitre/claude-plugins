## ADDED Requirements

### Requirement: One frame for every tab

Every tab SHALL draw in the same frame: the tab row, each tab labelled with its number key and the open one marked;
then a row of the open tab's actions, each labelled with its key, ending with `esc close`; then a rule line; then the
tab's content.

#### Scenario: The PR tab

- **WHEN** Raph opens the PR tab
- **THEN** the tab row reads `1: Docs  2: Changes  3: PR  4: Issue` with PR marked, the actions row reads `r: refresh`
  and `esc close`, and the PR follows under a rule line

#### Scenario: A tab with no action

- **WHEN** Raph opens the Changes tab
- **THEN** the actions row shows only `esc close`

### Requirement: Keys for lists

Each item of a list in the pane SHALL get a letter key, `a` to `z` in order without the action keys `h`, `o` and
`r`, drawn by the engine before its label; pressing the letter SHALL choose the item. Items past the last letter
SHALL have no key and stay pressable.

#### Scenario: The Changes tab

- **GIVEN** the session changed two files and made one commit
- **WHEN** Raph opens the Changes tab
- **THEN** the files read `a …` and `b …`, the commit reads `c …`, and pressing `c` shows the commit's diff

#### Scenario: The files of a change

- **WHEN** the Docs tab shows a change's `design.md` and Raph presses the letter before `tasks.md`
- **THEN** the tab shows `tasks.md`
