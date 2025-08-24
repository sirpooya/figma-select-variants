figma.showUI(__html__, { width: 230, height: 160 });

figma.ui.onmessage = async (msg) => {
  if (msg.type === 'search') {
    const searchTerms = msg.text.split(',').map(term => term.trim().toLowerCase()).filter(term => term.length > 0);
    
    if (searchTerms.length === 0) {
      figma.notify("Please enter search terms");
      return;
    }
    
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
          const matchingVariants = componentSet.children.filter(child => {
            const variantName = child.name.toLowerCase();
            // Check if variant name contains ALL search terms
            return searchTerms.every(term => variantName.includes(term));
          });
          nodesToSelect.push(...matchingVariants);
        }
      } else {
        // For any other node type, find its parent variant
        let parentVariant = null;
        let currentNode = node;
        
        // Walk up the hierarchy to find the parent variant
        while (currentNode && currentNode.type !== 'COMPONENT') {
          currentNode = currentNode.parent;
        }
        
        if (currentNode && currentNode.type === 'COMPONENT') {
          parentVariant = currentNode;
        }
        
        // If we found a parent variant and its name contains ALL search terms, keep this node
        if (parentVariant) {
          const variantName = parentVariant.name.toLowerCase();
          if (searchTerms.every(term => variantName.includes(term))) {
            nodesToSelect.push(node);
          }
        }
      }
    }

    // Select the matching nodes
    if (nodesToSelect.length > 0) {
      figma.currentPage.selection = nodesToSelect;
      figma.notify(`Selected ${nodesToSelect.length} matching item(s)`);
    } else {
      figma.notify(`No variants found matching all terms: "${searchTerms.join(', ')}"`);
    }
  }
};
