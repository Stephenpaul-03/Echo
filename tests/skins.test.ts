import test from 'node:test';
import assert from 'node:assert/strict';
// @ts-ignore -- Node test runner requires the TypeScript file extension.
import { skins, isSkinId, discDuration, discColors, mixColor, matrixColors, contrast, sameVisualTrack, stepMatrixLevels } from '../features/skins/skin-model.ts';

test('two named skins are valid and stale preference values are rejected', () => {
  assert.deepEqual(skins.map(s => s.id), ['vinyl', 'dot-matrix']);
  assert.equal(isSkinId('dot-matrix'), true);
  assert.equal(isSkinId('compact-disc'), false);
  assert.equal(isSkinId('other'), false);
  assert.equal(isSkinId(null), false);
});
test('the complete vinyl exchange is intentionally paced but under 1.4 seconds', () => {
  assert.ok(discDuration >= 900 && discDuration <= 1400);
});
test('artwork colors influence light and dark gradients', () => {
  assert.notDeepEqual(discColors(['#ff2200', '#224488'], false), discColors(['#00bb33', '#722288'], false));
  assert.notDeepEqual(discColors(['#ff2200'], true), discColors(['#ff2200'], false));
  assert.equal(discColors([], false).length, 3);
  assert.ok(discColors([], true).every(c => /^#[a-f0-9]{6}$/i.test(c)));
  assert.equal(mixColor('#000000', '#ffffff', .5), '#808080');
});

test('matrix colors derive from artwork and remain readable in light, dark and AMOLED', () => {
  for (const [dark, black] of [[false, false], [true, false], [true, true]]) {
    for (const color of ['#ffffff', '#000000', '#ff2200', '#00ff22', '#0011ff']) {
      const palette = matrixColors([color], dark, black);
      assert.ok(contrast(palette.foreground, palette.background) >= 4.5);
      assert.ok(contrast(palette.buttonText, palette.button) >= 4.5);
      assert.equal(palette.button, palette.foreground);
    }
    assert.notEqual(matrixColors(['#ff2200'], dark, black).foreground, matrixColors(['#2244ff'], dark, black).foreground);
  }
});
test('metadata updates do not imply another vinyl exchange', () => {
  const a = { sessionId: 'one', id: 'old', title: 'Song', artist: 'Artist', queueItemId: '1' } as Parameters<typeof sameVisualTrack>[0];
  assert.ok(a);
  assert.equal(sameVisualTrack(a, {...a, id: 'updated', artwork: 'new-art', durationMs: 1200}), true);
  assert.equal(sameVisualTrack(a, {...a, queueItemId: '2'}), false);
  assert.equal(sameVisualTrack(a, {...a, id: 'next', title: 'Different song'}), false);
});

test('visualizer drains from the top and refills from the bottom at two dots per frame', () => {
  let levels = [7, 4, 2, 0];
  const silence = [0, 0, 0, 0];
  for (const expected of [[5, 2, 0, 0], [3, 0, 0, 0], [1, 0, 0, 0], silence]) {
    levels = stepMatrixLevels(levels, silence);
    assert.deepEqual(levels, expected);
  }
  assert.equal(stepMatrixLevels(levels, silence), levels);
  const nextSong = [5, 1, 7, 3];
  for (const expected of [[2, 1, 2, 2], [4, 1, 4, 3], [5, 1, 6, 3], nextSong]) {
    levels = stepMatrixLevels(levels, nextSong);
    assert.deepEqual(levels, expected);
  }
});
