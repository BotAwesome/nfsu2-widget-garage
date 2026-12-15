// The layer tree: folders hold elements and folders. Pure functions, tested in test/tree.test.js.

export function all(list, out = []) {
  for (const n of list) { out.push(n); if (n.children) all(n.children, out); }
  return out;
}
export const find = (tree, id) => all(tree).find((n) => n.id === id) ?? null;

export function parentOf(tree, id, list = tree) {
  for (const n of list) {
    if (!n.children) continue;
    if (n.children.some((c) => c.id === id)) return n;
    const p = parentOf(tree, id, n.children);
    if (p) return p;
  }
  return null;
}
export const listOf = (tree, id) => parentOf(tree, id)?.children ?? tree;
export const contains = (node, id) => !!node.children?.some((c) => c.id === id || contains(c, id));

export function detach(tree, id) {
  const list = listOf(tree, id);
  const i = list.findIndex((c) => c.id === id);
  return i < 0 ? null : list.splice(i, 1)[0];
}

/**
 * Moves a layer. where: 'into' (top of a folder), 'before' / 'after' the target,
 * 'out' (right after the folder that holds the target), 'end' (bottom of the whole list).
 * A folder never moves into itself. Returns whether anything moved.
 */
export function move(tree, id, targetId, where) {
  const node = find(tree, id);
  if (!node) return false;
  if (where === 'end') { detach(tree, id); tree.push(node); return true; }
  const target = find(tree, targetId);
  if (!target || id === targetId || contains(node, targetId)) return false;
  if (where === 'into' && !target.children) return false;
  if (where === 'out') {
    const folder = parentOf(tree, targetId);
    if (!folder || folder.id === id) return false;
    detach(tree, id);
    const list = listOf(tree, folder.id);
    list.splice(list.indexOf(folder) + 1, 0, node);
    return true;
  }
  detach(tree, id);
  if (where === 'into') { target.children.unshift(node); target.open = true; return true; }
  const list = listOf(tree, targetId);
  list.splice(list.indexOf(target) + (where === 'after' ? 1 : 0), 0, node);
  return true;
}

/** Removes a layer; a folder goes with everything in it. */
export function remove(tree, id) { return !!detach(tree, id); }
