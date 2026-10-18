import test from 'node:test';
import assert from 'node:assert/strict';
import { insertCommands, insertCommandById, insertUnavailableReason } from '../apps/desktop/src/commands/insertCatalog.ts';

const context = { hasDocument: true, editable: true, hasSelection: false, inTable: false };

test('Insert command IDs are unique and provide an explanation', () => {
  assert.equal(new Set(insertCommands.map((command) => command.id)).size, insertCommands.length);
  for (const command of insertCommands) {
    assert.ok(command.label && command.description && command.group);
    assert.equal(insertCommandById[command.id], command);
  }
});

test('Insert availability distinguishes reading, editing, selection, and table context', () => {
  // Reading mode allows Header & Footer inspection
  assert.equal(insertUnavailableReason(insertCommandById.header, { ...context, editable: false }), null);
  assert.equal(insertUnavailableReason(insertCommandById.footer, { ...context, editable: false }), null);
  
  // Read-only blocks page-break
  assert.match(insertUnavailableReason(insertCommandById['page-break'], { ...context, editable: false }), /read-only/);
  
  // Selection requirement
  assert.match(insertUnavailableReason(insertCommandById['convert-text-to-table'], context), /Select/);
  assert.equal(insertUnavailableReason(insertCommandById['convert-text-to-table'], { ...context, hasSelection: true }), null);
  
  // Missing document blocks everything
  assert.match(insertUnavailableReason(insertCommandById.header, { ...context, hasDocument: false }), /Open a document/);
});
