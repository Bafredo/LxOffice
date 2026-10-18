import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeUnderlineColor } from '../apps/desktop/src/extensions/StyledUnderline.ts';

test('underline colors survive browser CSS normalization', () => {
  assert.equal(normalizeUnderlineColor('rgb(192, 0, 0)'), '#c00000');
  assert.equal(normalizeUnderlineColor('#C00'), '#cc0000');
  assert.equal(normalizeUnderlineColor('currentcolor'), 'currentColor');
});
