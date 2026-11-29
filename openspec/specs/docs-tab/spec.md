# docs-tab Specification

## Purpose

Show a Markdown document (a plan, a spec, a report) inside the session, as readable as Claude's own replies, with its
pictures.

## Requirements

### Requirement: Draw the document

The Docs tab SHALL draw the document's Markdown, reading the file each time it is shown so it reflects the file's
current content, with its path above it.

#### Scenario: A plan updated on disk

- **GIVEN** the Docs tab shows a file
- **WHEN** the file changes and Claude shows it again
- **THEN** the tab draws the new content

### Requirement: Pictures

Images the document links (PNG, SVG) and its Mermaid code blocks SHALL be drawn as pictures where the terminal can
draw them, and as their alt text or the diagram's source where it cannot.

#### Scenario: A diagram in a plan

- **WHEN** a shown document holds a Mermaid code block
- **THEN** the tab draws the diagram as a picture in kitty or Ghostty

#### Scenario: A terminal without pictures

- **WHEN** the terminal cannot draw pictures
- **THEN** the tab shows the image's alt text, and a diagram's source as code

### Requirement: An image on its own

Showing a PNG or SVG file SHALL draw it in the Docs tab, as kitty-image's `show_image` did inline.

#### Scenario: A chart

- **WHEN** Claude shows a PNG file
- **THEN** the Docs tab draws it with its file name

### Requirement: A file that cannot be shown

A missing file, or one that is neither Markdown nor an image, SHALL leave the pane's previous content with a one-line
reason, and the tool result SHALL say so, so Claude can tell Raph.

#### Scenario: A wrong path

- **WHEN** Claude shows a path that does not exist
- **THEN** the tool result says the file was not found, and the pane keeps its previous content

### Requirement: Open with the default app

For an existing file the tab cannot draw, the Docs tab SHALL offer to open it with the system's default app (`open` on
macOS) and SHALL open it only when Raph asks; the tool result SHALL mention the offer.

#### Scenario: A PDF

- **WHEN** Claude shows a PDF file
- **THEN** the tab says it cannot draw it and offers "Open with the default app", and nothing opens until Raph presses
  it

### Requirement: Files of an OpenSpec change

When the shown document is inside an OpenSpec change (`openspec/changes/<id>/`, or `openspec/changes/archive/<id>/`
once archived) that holds more than one Markdown file, the Docs tab SHALL list that change's Markdown files (proposal,
design, tasks, spec deltas) and show the one Raph picks, marking the current file.

#### Scenario: Reading a change

- **WHEN** Claude shows a change's `design.md`
- **THEN** the tab lists the change's other Markdown files, and pressing one shows it

#### Scenario: A document outside a change

- **WHEN** Claude shows a Markdown file that is not in an OpenSpec change
- **THEN** the tab lists no other files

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
