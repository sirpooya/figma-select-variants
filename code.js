figma.showUI(__html__, { width: 340, height: 280 });

figma.ui.onmessage = async (msg) => {
  if (msg.type === 'search') {
    const searchText = msg.text.toLowerCase();
    
    // Check if anything is selected
    if (figma.currentPage.selection.length === 0) {
      figma.notify("There's nothing selected");
      return;
    }

    const selectedNodes = figma.currentPage.selection;
    const nodesToSelect = [];

    // Process each selected node
    for (const node of selectedNodes) {
      if (node.type === 'COMPONENT') {
        // If a whole component is selected, find all variants with matching names
        const componentSet = node.parent;
        if (componentSet && componentSet.type === 'COMPONENT_SET') {
          const matchingVariants = componentSet.children.filter(child => 
            child.name.toLowerCase().includes(searchText)
          );
          nodesToSelect.push(...matchingVariants);
        }
      } else if (node.parent && node.parent.type === 'COMPONENT') {
        // If a layer within a variant is selected, check if the variant name matches
        const variant = node.parent;
        if (variant.name.toLowerCase().includes(searchText)) {
          nodesToSelect.push(node);
        }
      } else if (node.parent && node.parent.parent && node.parent.parent.type === 'COMPONENT') {
        // Handle nested layers within variants
        const variant = node.parent.parent;
        if (variant.name.toLowerCase().includes(searchText)) {
          nodesToSelect.push(node);
        }
      }
    }

    // Select the matching nodes
    if (nodesToSelect.length > 0) {
      figma.currentPage.selection = nodesToSelect;
      figma.notify(`Selected ${nodesToSelect.length} matching item(s)`);
    } else {
      figma.notify(`No variants found matching "${msg.text}"`);
    }
  }
};
