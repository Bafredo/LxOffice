import test from 'node:test';
import assert from 'node:assert/strict';
import { homeCommands, homeCommandById, homeUnavailableReason } from '../apps/desktop/src/commands/homeCatalog.ts';

const context = { hasDocument: true, editable: true, hasSelection: false, inList: false };

test('Home command IDs are unique and provide an explanation', () => {
  assert.equal(new Set(homeCommands.map((command) => command.id)).size, homeCommands.length);
  for (const command of homeCommands) {
    assert.ok(command.label && command.description && command.group);
    assert.equal(homeCommandById[command.id], command);
  }
});

test('availability distinguishes reading, editing, selection, and list context', () => {
  assert.equal(homeUnavailableReason(homeCommandById.find, { ...context, editable: false }), null);
  assert.match(homeUnavailableReason(homeCommandById.bold, { ...context, editable: false }), /read-only/);
  assert.match(homeUnavailableReason(homeCommandById.cut, context), /Select/);
  assert.equal(homeUnavailableReason(homeCommandById.copy, { ...context, editable: false, hasSelection: true }), null);
  assert.match(homeUnavailableReason(homeCommandById['increase-indent'], context), /list item/);
  assert.equal(homeUnavailableReason(homeCommandById['increase-indent'], { ...context, inList: true }), null);
});
