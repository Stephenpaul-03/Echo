import test from 'node:test';
import assert from 'node:assert/strict';
// @ts-ignore -- Node test runner requires the TypeScript file extension.
import { skins, isSkinId, discDuration, discColors, mixColor } from '../features/skins/skin-model.ts';

test('three named skins are valid and stale preference values are rejected', () => {
  assert.deepEqual(skins.map(s => s.id), ['vinyl', 'compact-disc', 'dot-matrix']);
  assert.equal(isSkinId('dot-matrix'), true);
  assert.equal(isSkinId('other'), false);
  assert.equal(isSkinId(null), false);
});
test('the complete vinyl exchange stays below 700ms', () => {
  assert.ok(discDuration >= 400 && discDuration <= 700);
});
test('artwork colors influence light and dark gradients', () => {
  assert.notDeepEqual(discColors(['#ff2200', '#224488'], false), discColors(['#00bb33', '#722288'], false));
  assert.notDeepEqual(discColors(['#ff2200'], true), discColors(['#ff2200'], false));
  assert.equal(discColors([], false).length, 3);
  assert.ok(discColors([], true).every(c => /^#[a-f0-9]{6}$/i.test(c)));
  assert.equal(mixColor('#000000', '#ffffff', .5), '#808080');
});
