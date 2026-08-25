# Variant Multiselect Filter - Figma Plugin

Filter a Figma selection down to the variants you care about, using dropdowns built
from the component set's real variant properties. No naming conventions to memorise,
no search syntax to type.

Built for the Multi-Edit Variants workflow: select the same layer across every
variant, then narrow that selection to only the variants matching the properties
you pick, and keep editing.

## How it works

1. Select a component set, or select layers inside its variants.
2. Run the plugin. It reads the variant properties off the parent component set and
   renders one dropdown per property.
3. Pick values. The selection updates live to only the matching layers or variants.

### Multi-select and logic

Each dropdown is multi-select and defaults to **Any**.

- Within one property the values are OR: `Size = MD, LG`.
- Across properties they are AND: `Size = MD, LG` **and** `Style = Accent`.

### Controls

A property with six values or fewer renders as a segmented control, so the values
are one click away, wrapping to a second row when they get too narrow. Anything
longer renders as a dropdown. Both are multi-select.

Values that would yield nothing given the other active filters are dimmed. The footer
shows `matched of total`.

### The filter base

The plugin snapshots your selection as the **base** it filters from. Filtering does
not shrink that base, so you can widen a dropdown back out and get the items back.

The base is re-taken whenever you change the selection by hand on canvas, and never
when the plugin changes it itself. **Reset** clears the filters and re-takes the base
from the current selection.

### Selection scenarios

| You selected | The plugin selects |
| --- | --- |
| A component set | The matching variants inside it |
| Layers inside variants | The layers whose parent variant matches |
| Nothing relevant | Nothing, with a hint in the panel |

### Name contains

An optional field at the bottom filters on the variant's full name, comma separated,
AND logic. It is an escape hatch for anything not expressible as a variant property.

## Multiple component sets

If the selection spans more than one component set, the properties are unioned. A
property marked with `*` does not exist on every set involved, and filtering on it
excludes items from the sets that lack it.

## Installation

1. Clone or download this repository.
2. In Figma go to Plugins, Development, Import plugin from manifest.
3. Pick `manifest.json` from this folder.

## File structure

```
figma-select-variants/
├── manifest.json   # Plugin configuration
├── code.js         # Sandbox: reads variant properties, filters, applies selection
├── ui.html         # Panel: dropdowns, counts, name filter
├── CLAUDE.md       # Notes for working on this repo
└── README.md       # This file
```

## Technical notes

- Variant properties come from `componentPropertyDefinitions` (VARIANT entries) with
  a fallback to parsing the canonical variant name (`Size=MD, Style=Accent`), so the
  plugin keeps working regardless of which accessor Figma deprecates next.
- A variant is identified as a `COMPONENT` whose direct parent is a `COMPONENT_SET`,
  which correctly skips plain components nested inside a variant.
- Vanilla JS, no build step.

## License

MIT.
