# Smart Select Variants - Figma Plugin

Select and filter variants by their real component properties, using controls built
from the component set itself. No naming conventions to memorise, no search syntax
to type.

Built for the Multi-Edit Variants workflow: pick one layer and the plugin selects its
counterpart in every variant, then narrow that down to only the variants matching the
properties you choose, and keep editing.

## How it works

1. Select a component set, or select layers inside its variants.
2. Run the plugin. It reads the variant properties off the parent component set and
   renders one control per property.
3. Pick values. The selection updates live to only the matching layers or variants.

### Multi-select and logic

Every control is multi-select and defaults to **Any**.

- Within one property the values are OR: `Size = MD, LG`.
- Across properties they are AND: `Size = MD, LG` **and** `Style = Accent`.

### Controls

A property with six values or fewer renders as a segmented control, so the values
are one click away. Every segment is the same fixed width, in every row, so the
controls line up down the panel instead of stretching to fill each row. A row never
wraps: when the values stop fitting it scrolls sideways.

Anything longer renders as a dropdown: a floating menu that overlays the panel,
dismissed by clicking outside or pressing Escape. It stays open while you tick
several values, and flips above the trigger when there is no room below.

Values that would match nothing given the other active filters are dimmed.

### Multi-edit selection

Select one layer inside a single variant and the plugin expands the selection to the
matching layer in every other variant of the set, which is what you would have got
from Figma's Multi-Edit Variants. Counterparts are matched the way Figma matches them,
by identical layer name at an identical nesting position, so a renamed layer in one
variant is left out.

If your selection already spans several variants, it is used as-is.

### The filter base

The plugin snapshots your selection as the **base** it filters from. Filtering does
not shrink that base, so you can widen a control back out and get the items back.

The base is re-taken whenever you change the selection by hand on canvas, and never
when the plugin changes it itself.

### Selection scenarios

| You selected | The plugin selects |
| --- | --- |
| A component set | The matching variants inside it |
| Layers inside variants | The layers whose parent variant matches |
| Nothing relevant | Nothing, with a hint in the panel |

## Multiple component sets

If the selection spans more than one component set, the properties are unioned. A
property marked with `*` does not exist on every set involved, and filtering on it
excludes items from the sets that lack it.

## Panel size

The height always fits the content, capped at 420px so a long property list cannot
balloon the window; past that the panel scrolls. The width is user-resizable by
dragging the right edge (220 to 480px) with no visible grip, and the dragged width
persists as the content changes.

## Installation

1. Clone or download this repository.
2. In Figma go to Plugins, Development, Import plugin from manifest.
3. Pick `manifest.json` from this folder.

## File structure

```
figma-select-variants/
├── manifest.json   # Plugin configuration
├── code.js         # Sandbox: reads variant properties, filters, applies selection
├── ui.html         # Panel: property controls
├── CLAUDE.md       # Notes for working on this repo
└── README.md       # This file
```

## Technical notes

- Variant properties come from `componentPropertyDefinitions` (VARIANT entries) with
  a fallback to parsing the canonical variant name (`Size=MD, Style=Accent`), so the
  plugin keeps working regardless of which accessor Figma deprecates next.
- A variant is identified as a `COMPONENT` whose direct parent is a `COMPONENT_SET`,
  which correctly skips plain components nested inside a variant.
- Plugin-driven selection changes are told apart from the user's by comparing
  selection ids, so filtering never clobbers the base it filters from.
- Vanilla JS, no build step.

## License

MIT.
