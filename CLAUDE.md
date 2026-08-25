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
- Width is fixed at 268. Height is driven by the UI measuring `#root` and posting
  `resize`, clamped in `code.js`.

## Writing style

No em dashes and no spaced en dashes in prose, comments, commit messages, or docs.
