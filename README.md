# Select Variants by Name - Figma Plugin

A Figma plugin that helps you search and select component variants by name, with intelligent selection handling for different scenarios.

## Features

- **Smart Selection Logic**: Handles different selection scenarios automatically
- **Variant Name Search**: Search through component variant names using text input
- **Flexible Selection**: Works with whole components or individual layers within variants
- **Clean UI**: Modern, intuitive interface that integrates seamlessly with Figma

## How It Works

### Scenario 1: Nothing Selected
- Plugin shows notification: "There's nothing selected"

### Scenario 2: Whole Component Selected
- When you select a component, the plugin finds all variants with names matching your search text
- Selects all matching variants

### Scenario 3: Multiple Layers Within Variants Selected
- When you select layers within different variants, the plugin keeps only those layers whose parent variant names match your search text
- Perfect for filtering specific elements across multiple variants

## Installation

1. **Clone or download** this repository
2. **Open Figma** and go to Plugins → Development → New Plugin
3. **Choose "Import plugin from manifest"**
4. **Select the `manifest.json` file** from this folder
5. **Click "Import"** to add the plugin

## Usage

1. **Select** the component or layers you want to work with
2. **Run** the "Select Variants by Name" plugin
3. **Enter** your search text in the input field
4. **Click** "Search & Select" or press Enter
5. **View** the results - matching variants/layers will be automatically selected

## File Structure

```
figma-select-variants/
├── manifest.json    # Plugin configuration
├── code.js         # Main plugin logic
├── ui.html         # User interface
└── README.md       # This file
```

## Development

To modify the plugin:

- **`code.js`**: Contains the main plugin logic for handling selections and variant searching
- **`ui.html`**: Contains the user interface HTML and styling
- **`manifest.json`**: Plugin metadata and configuration

## Requirements

- Figma Desktop App or Figma Web
- Plugin development enabled

## License

This project is open source and available under the MIT License.
