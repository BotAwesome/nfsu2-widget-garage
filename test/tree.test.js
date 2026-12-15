import { test } from 'node:test';
import assert from 'node:assert/strict';
import { move, find, parentOf, all } from '../src/lib/tree.js';

const tree = () => [
  { id: 'A', type: 'folder', children: [{ id: 'a1', type: 'el' }, { id: 'B', type: 'folder', children: [{ id: 'b1', type: 'el' }] }] },
  { id: 'x', type: 'el' },
];

test('a layer moves into a folder, before and after layers, out of a folder and to the end', () => {
  const t = tree();
  assert.ok(move(t, 'x', 'B', 'into'));
  assert.equal(parentOf(t, 'x').id, 'B');
  assert.ok(move(t, 'x', 'a1', 'before'));
  assert.deepEqual(find(t, 'A').children.map((n) => n.id), ['x', 'a1', 'B']);
  assert.ok(move(t, 'b1', 'b1', 'out') === false);
  assert.ok(move(t, 'x', 'b1', 'out'));
  assert.deepEqual(find(t, 'A').children.map((n) => n.id), ['a1', 'B', 'x']);
  assert.ok(move(t, 'x', null, 'end'));
  assert.equal(t.at(-1).id, 'x');
  assert.equal(parentOf(t, 'x'), null);
});

test('a folder never moves into itself or its own folders', () => {
  const t = tree();
  assert.equal(move(t, 'A', 'B', 'into'), false);
  assert.equal(move(t, 'A', 'b1', 'after'), false);
  assert.equal(all(t).length, 5);
});
