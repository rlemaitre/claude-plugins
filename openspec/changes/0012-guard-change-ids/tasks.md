# Tasks

## 1. The guard

- [x] 1.1 Add tests to `tests/kaizen-openspec_test.sh`: the expected id goes through; a number taken in the archive is
  refused with the expected id in the message; an id with no prefix is refused; other commands are unchanged. Verify
  the new refusal tests fail
- [x] 1.2 Add the guard to `plugins/kaizen/bin/kaizen-openspec`, and verify all `tests/kaizen*_test.sh` pass, also
  under `/bin/bash` 3.2
- [x] 1.3 Remove the guard once and verify the refusal tests turn red, then restore it

## 2. Release

- [x] 2.1 No README describes `kaizen-openspec` (the skills already name `kaizen-change-id`); bump `plugin.json` to
  `0.12.1`, and verify `claude plugin validate ./plugins/kaizen` passes
