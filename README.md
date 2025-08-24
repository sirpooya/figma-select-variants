# Select Variants by Name - Figma Plugin

A powerful Figma plugin that helps you search and select component variants by name using advanced search criteria and intelligent selection handling.

## Features

- **Advanced Search**: Use comma-separated terms for precise variant matching
- **AND Logic**: Find variants that contain ALL specified search terms
- **Smart Selection Logic**: Automatically handles different selection scenarios
- **Hierarchy Navigation**: Intelligently finds parent variants for nested layers
- **Clean, Simple UI**: Minimal interface that integrates seamlessly with Figma
- **Flexible Selection**: Works with whole components or individual layers within variants

## How It Works

### Search with Multiple Criteria
- **Comma-separated terms**: Enter multiple search terms separated by commas
- **AND logic**: Plugin finds variants containing ALL specified terms
- **Example**: Search for `MD, Accent` finds variants with both "MD" AND "Accent" in their names

### Selection Scenarios

#### Scenario 1: Nothing Selected
- Plugin shows notification: "There's nothing selected"

#### Scenario 2: Whole Component Selected
- When you select a component, the plugin finds all variants with names matching ALL your search terms
- Selects all matching variants

#### Scenario 3: Multiple Layers Within Variants Selected
- When you select layers within different variants, the plugin keeps only those layers whose parent variant names contain ALL your search terms
- Perfect for filtering specific elements across multiple variants with precise criteria

## Installation

1. **Clone or download** this repository
2. **Open Figma** and go to Plugins → Development → New Plugin
3. **Choose "Import plugin from manifest"**
4. **Select the `manifest.json` file** from this folder
5. **Click "Import"** to add the plugin

## Usage

1. **Select** the component or layers you want to work with
2. **Run** the "Select Variants by Name" plugin
3. **Enter** your search criteria (single term or comma-separated terms)
4. **Click** "Select Matching" or press Enter
5. **View** the results - matching variants/layers will be automatically selected

## Search Examples

### Single Term Search
- `MD` → Finds all variants containing "MD"

### Multiple Term Search (AND Logic)
- `MD, Accent` → Finds variants containing both "MD" AND "Accent"
- `size=LG, style=Accent` → Finds variants containing both "size=lg" AND "style=accent"
- `Default, False` → Finds variants containing both "Default" AND "False"

### Complex Variant Names
The plugin works perfectly with complex variant naming structures like:
- `size=MD, style=Accent, altColor=False, width=Auto, state=Default, disabled=False`
- `size=LG, style=Primary, altColor=True, width=Fixed, state=Hover, disabled=True`

## File Structure

```
figma-select-variants/
├── manifest.json    # Plugin configuration
├── code.js         # Main plugin logic with advanced search
├── ui.html         # Clean, simplified user interface
└── README.md       # This file
```

## Technical Details

### Search Algorithm
- Splits input by commas and trims whitespace
- Converts all terms to lowercase for case-insensitive matching
- Uses `Array.every()` to ensure ALL terms are found in variant names
- Handles nested layer hierarchies to find parent variants

### Selection Logic
- Automatically detects selection type (component vs. layers)
- Walks up the node hierarchy to find parent variants
- Filters selections based on variant name matching
- Maintains original layer selection when variants match

## Development

To modify the plugin:

- **`code.js`**: Contains the main plugin logic for handling selections, variant searching, and comma-separated term processing
- **`ui.html`**: Contains the simplified user interface with modern styling
- **`manifest.json`**: Plugin metadata and configuration

## Requirements

- Figma Desktop App or Figma Web
- Plugin development enabled

## License

This project is open source and available under the MIT License.
