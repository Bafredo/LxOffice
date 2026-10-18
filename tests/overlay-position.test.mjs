import test from 'node:test';
import assert from 'node:assert/strict';
import { placePopover } from '../apps/desktop/src/components/Overlay/geometry.ts';

test('places a menu below its trigger when there is room', () => {
  const result = placePopover({ trigger: { left: 90, right: 140, top: 70, bottom: 110 }, width: 208, height: 198, viewportWidth: 800, viewportHeight: 600, align: 'start' });
  assert.deepEqual(result, { left: 90, top: 114, maxHeight: 478 });
});

test('flips a tall menu above the trigger and keeps it within the viewport', () => {
  const result = placePopover({ trigger: { left: 700, right: 780, top: 500, bottom: 540 }, width: 280, height: 320, viewportWidth: 800, viewportHeight: 600, align: 'start' });
  assert.equal(result.left, 512);
  assert.equal(result.top, 176);
  assert.ok(result.top >= 8 && result.top + 320 <= 600);
});

test('shifts a menu away from the left edge', () => {
  const result = placePopover({ trigger: { left: 2, right: 32, top: 20, bottom: 50 }, width: 190, height: 100, viewportWidth: 800, viewportHeight: 600, align: 'end' });
  assert.equal(result.left, 8);
});
