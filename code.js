// Variant Filter
// Reads the real variant properties off the parent component set and filters the
// current selection down to the layers whose parent variant matches.

figma.showUI(__html__, { width: 268, height: 320, themeColors: true });

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

// The selection we filter *from*. Snapshotted whenever the user changes the
// selection by hand, never when the plugin changes it itself. Without this the
// first filter would narrow the selection, which would narrow the available
// properties, and there'd be no way to widen back out.
let baseEntries = [];
let propertySchema = [];
let lastAppliedIds = '';
let currentFilters = {};
let currentNameQuery = '';
let lastWidth = 268;
let lastHeight = 320;

// ---------------------------------------------------------------------------
// Variant helpers
// ---------------------------------------------------------------------------

// A variant is a COMPONENT whose direct parent is a COMPONENT_SET. Walking up to
// the first COMPONENT is not enough: a plain component nested inside a variant
// would stop the walk early.
function findVariantAncestor(node) {
  let current = node;
  while (current && current.type !== 'PAGE' && current.type !== 'DOCUMENT') {
    if (current.type === 'COMPONENT' && current.parent && current.parent.type === 'COMPONENT_SET') {
      return current;
    }
    current = current.parent;
  }
  return null;
}

// "Size=MD, Style=Accent" -> { Size: "MD", Style: "Accent" }
function parseVariantName(name) {
  const props = {};
  const parts = name.split(',');
  for (const part of parts) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim();
    if (key) props[key] = value;
  }
  return props;
}

function getVariantProps(variant) {
  let props = null;
  try {
    props = variant.variantProperties;
  } catch (e) {
    props = null;
  }
  if (props && Object.keys(props).length > 0) return props;
  // Fallback for when the accessor is unavailable: the variant name is the
  // canonical serialisation of the same data.
  return parseVariantName(variant.name);
}

// { propName: [value, ...] } in declaration order.
function getSetDefinitions(componentSet) {
  const out = {};
  let defs = null;
  try {
    defs = componentSet.componentPropertyDefinitions;
  } catch (e) {
    defs = null;
  }
  if (defs) {
    for (const key in defs) {
      const def = defs[key];
      if (def && def.type === 'VARIANT' && Array.isArray(def.variantOptions)) {
        out[key] = def.variantOptions.slice();
      }
    }
  }
  if (Object.keys(out).length > 0) return out;

  // Fallback: derive the options from the variant names themselves.
  for (const child of componentSet.children) {
    if (child.type !== 'COMPONENT') continue;
    const props = parseVariantName(child.name);
    for (const key in props) {
      if (!out[key]) out[key] = [];
      if (out[key].indexOf(props[key]) === -1) out[key].push(props[key]);
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Base selection
// ---------------------------------------------------------------------------

function buildBase() {
  const entries = [];
  const seen = {};

  for (const node of figma.currentPage.selection) {
    if (node.type === 'COMPONENT_SET') {
      // A whole set selected: the base is every variant inside it.
      for (const child of node.children) {
        if (child.type !== 'COMPONENT' || seen[child.id]) continue;
        seen[child.id] = true;
        entries.push({ node: child, variant: child, set: node, props: getVariantProps(child) });
      }
      continue;
    }

    const variant = findVariantAncestor(node);
    if (!variant || seen[node.id]) continue;
    seen[node.id] = true;
    entries.push({ node: node, variant: variant, set: variant.parent, props: getVariantProps(variant) });
  }

  baseEntries = entries;
  propertySchema = buildSchema(entries);
}

// Union of the variant properties across every component set the base touches.
function buildSchema(entries) {
  const sets = [];
  const setIds = {};
  for (const entry of entries) {
    if (entry.set && !setIds[entry.set.id]) {
      setIds[entry.set.id] = true;
      sets.push(entry.set);
    }
  }

  const order = [];
  const byName = {};

  for (const set of sets) {
    const defs = getSetDefinitions(set);
    for (const name in defs) {
      if (!byName[name]) {
        byName[name] = { name: name, values: [], setCount: 0 };
        order.push(name);
      }
      byName[name].setCount++;
      for (const value of defs[name]) {
        if (byName[name].values.indexOf(value) === -1) byName[name].values.push(value);
      }
    }
  }

  // Pick up any value present on a variant but missing from the definitions.
  for (const entry of entries) {
    for (const name in entry.props) {
      if (!byName[name]) {
        byName[name] = { name: name, values: [], setCount: sets.length };
        order.push(name);
      }
      const value = entry.props[name];
      if (byName[name].values.indexOf(value) === -1) byName[name].values.push(value);
    }
  }

  return order.map(function (name) {
    return {
      name: name,
      values: byName[name].values,
      // Flagged in the UI when the property doesn't exist on every set involved.
      partial: sets.length > 1 && byName[name].setCount < sets.length
    };
  });
}

// ---------------------------------------------------------------------------
// Filtering
// ---------------------------------------------------------------------------

function entryMatches(entry, filters, nameTerms, skipProp) {
  for (const prop in filters) {
    if (prop === skipProp) continue;
    const allowed = filters[prop];
    if (!allowed || allowed.length === 0) continue; // "Any"
    const value = entry.props[prop];
    if (value === undefined || allowed.indexOf(value) === -1) return false;
  }
  if (nameTerms.length > 0) {
    const name = entry.variant.name.toLowerCase();
    for (const term of nameTerms) {
      if (name.indexOf(term) === -1) return false;
    }
  }
  return true;
}

function parseNameQuery(text) {
  return String(text || '')
    .split(',')
    .map(function (t) { return t.trim().toLowerCase(); })
    .filter(function (t) { return t.length > 0; });
}

function computeMatches(filters, nameTerms) {
  return baseEntries.filter(function (entry) {
    return entryMatches(entry, filters, nameTerms, null);
  });
}

// For each property, how many entries a given value would yield if the other
// filters stayed as they are. Lets the UI dim options that lead nowhere.
function computeFacets(filters, nameTerms) {
  const facets = {};
  for (const prop of propertySchema) {
    const counts = {};
    for (const entry of baseEntries) {
      if (!entryMatches(entry, filters, nameTerms, prop.name)) continue;
      const value = entry.props[prop.name];
      if (value === undefined) continue;
      counts[value] = (counts[value] || 0) + 1;
    }
    facets[prop.name] = counts;
  }
  return facets;
}

// ---------------------------------------------------------------------------
// Applying
// ---------------------------------------------------------------------------

function applySelection(nodes) {
  const live = nodes.filter(function (n) { return !n.removed; });
  lastAppliedIds = live.map(function (n) { return n.id; }).join(',');
  figma.currentPage.selection = live;
}

function currentSelectionIds() {
  return figma.currentPage.selection.map(function (n) { return n.id; }).join(',');
}

// ---------------------------------------------------------------------------
// Messaging
// ---------------------------------------------------------------------------

function sendSchema() {
  const setIds = {};
  let setCount = 0;
  for (const entry of baseEntries) {
    if (entry.set && !setIds[entry.set.id]) {
      setIds[entry.set.id] = true;
      setCount++;
    }
  }

  figma.ui.postMessage({
    type: 'schema',
    properties: propertySchema,
    total: baseEntries.length,
    setCount: setCount,
    hasSelection: figma.currentPage.selection.length > 0
  });
}

function sendStats(matches) {
  figma.ui.postMessage({
    type: 'stats',
    matchCount: matches.length,
    total: baseEntries.length,
    facets: computeFacets(currentFilters, parseNameQuery(currentNameQuery))
  });
}

function refresh() {
  buildBase();
  currentFilters = {};
  currentNameQuery = '';
  sendSchema();
  sendStats(baseEntries);
}

figma.on('selectionchange', function () {
  // Ignore the change we caused ourselves, otherwise every filter would reset
  // the base it was filtering from.
  if (currentSelectionIds() === lastAppliedIds) return;
  refresh();
});

figma.ui.onmessage = function (msg) {
  if (msg.type === 'filter') {
    currentFilters = msg.filters || {};
    currentNameQuery = msg.nameQuery || '';
    const matches = computeMatches(currentFilters, parseNameQuery(currentNameQuery));
    applySelection(matches.map(function (e) { return e.node; }));
    sendStats(matches);
    return;
  }

  if (msg.type === 'rebase') {
    lastAppliedIds = '';
    refresh();
    return;
  }

  if (msg.type === 'resize') {
    // Content-driven auto-fit is capped tighter than a manual drag: a
    // property list should never balloon the window just because a
    // component set has a lot of variants, but a user who deliberately
    // resizes gets more headroom to work with.
    const maxHeight = msg.manual ? 720 : 560;
    const width = msg.width
      ? Math.max(220, Math.min(480, Math.round(msg.width)))
      : lastWidth;
    const height = Math.max(160, Math.min(maxHeight, Math.round(msg.height)));
    lastWidth = width;
    lastHeight = height;
    figma.ui.resize(width, height);
    return;
  }

  if (msg.type === 'close') {
    figma.closePlugin();
  }
};

refresh();
