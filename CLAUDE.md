# CLAUDE.md

Guidance for working in this repo.

## What this is

A Figma plugin that filters the current selection down to the variants matching a set
of variant-property values chosen from dropdowns. Three files, vanilla JS, **no build
step and no dependencies**. Do not introduce a bundler, TypeScript, or npm packages
unless explicitly asked.

- `manifest.json` - plugin config. `main: code.js`, `ui: ui.html`.
- `code.js` - runs in the Figma sandbox. Owns all `figma.*` API access.
- `ui.html` - the panel. Self-contained HTML, CSS and JS in one file. No network access
  (`networkAccess.allowedDomains` is `none`), so everything must stay inline.

## Testing

There is no test harness and no way to run this outside Figma. Verify changes with:

```
node --check code.js
```

then reload the plugin in the Figma desktop app (Plugins, Development, and the plugin
will pick up file changes on re-run). Anything beyond a syntax check needs a real
component set in a Figma file.

## Architecture

`code.js` and `ui.html` talk over `postMessage` only. Message contract:

**UI to sandbox**
- `{ type: 'filter', filters, nameQuery }` - filters is `{ propName: [value, ...] }`,
  an empty or absent array means "Any". Sent on every dropdown change (debounced for
  the text field). The sandbox applies the selection and replies with `stats`.
- `{ type: 'rebase' }` - clear filters and re-snapshot the base from the live selection.
- `{ type: 'resize', height }` - the UI measures itself and asks for a window height.

**Sandbox to UI**
- `{ type: 'schema', properties, total, setCount, hasSelection }` - the property list to
  render. Sent when the base changes.
- `{ type: 'stats', matchCount, total, facets }` - facets is
  `{ propName: { value: count } }`, used only to dim values that would match nothing.

## Two invariants that are easy to break

**1. The filter base is not the live selection.**

`baseEntries` is the snapshot we filter *from*. If it were re-derived from the live
selection, the first filter would narrow the selection, which would narrow the property
list, and there would be no way to widen back out. Filtering must never rebuild the base.

**2. Distinguish our own selection changes from the user's.**

`figma.on('selectionchange')` fires for plugin-driven changes too. We compare the live
selection ids against `lastAppliedIds` (set in `applySelection`) and skip the rebuild
when they match. Do not replace this with a boolean "ignore next event" flag: if Figma
skips the event because the selection is unchanged, the flag stays set and swallows the
user's next real change.

## Multi-edit counterpart expansion

Selecting a single layer inside one variant expands the base to that layer's
counterpart in every sibling variant, so there is something to filter. This mirrors
what Figma's own Multi-Edit Variants would have selected.

There is **no Plugin API for toggling multi-edit mode** (`figma.mode` and
`figma.editorType` are both read-only), so the plugin reproduces the selection rather
than driving the feature. Figma's multi-edit borrows Smart Animate's matching rules,
which key on an identical layer *name* at an identical nesting *position* - so
`pathFromVariant`/`nodeAtPath` walk the child-index path and require the name to match
at every step. A renamed layer in one variant correctly drops out.

The expansion is skipped when the selection already spans several variants of the same
set: the user is driving multi-edit themselves and their selection is taken as-is.

## Figma API notes

- A **variant** is a `COMPONENT` whose *direct parent* is a `COMPONENT_SET`.
  `findVariantAncestor` relies on this. Walking up to the first `COMPONENT` is wrong: a
  plain component nested inside a variant would stop the walk early.
- Variant property values are read via `variantProperties` with a fallback to parsing
  the variant name (`"Size=MD, Style=Accent"`), which is the canonical serialisation of
  the same data. Property *options* come from `componentPropertyDefinitions` entries
  with `type === 'VARIANT'`, falling back to a scan of the children's names. Keep both
  paths: Figma has deprecated accessors in this area before.
- VARIANT keys in `componentPropertyDefinitions` are plain names. Only non-variant
  properties carry the `#id` suffix.

## UI conventions

- Themed with `figma-color-*` CSS variables (`themeColors: true` in `showUI`), each with
  a light-mode fallback in the `var()`. Keep the fallbacks.
- The panel re-renders wholesale from state on every change. Keep it that way, it is
  small enough and avoids partial-update bugs. The floating menu is rebuilt and
  repositioned by `syncMenu` at the end of every render, so it survives a re-render
  while staying open (needed for multi-select).
- A property with `SEGMENTED_MAX` values or fewer renders as a segmented control,
  anything longer as a dropdown. Do not show per-value match counts: the facet numbers
  are only there to dim values that would match nothing.
- Segments are one fixed width (`flex: 0 0 58px`) in every row, never stretched to fill
  the row. Equal widths across the whole panel are the point: do not swap this for
  `flex: 1 1 0`, which makes a 2-value row's segments twice as wide as a 5-value row's.
  Rows never wrap; when the values stop fitting the row scrolls sideways.
- The selected state uses `--figma-color-bg-inverse` (dark neutral), not the blue accent.
- Width is fixed at 268. Height is driven by the UI measuring `#root` and posting
  `resize`, clamped in `code.js`.

## Writing style

No em dashes and no spaced en dashes in prose, comments, commit messages, or docs.
