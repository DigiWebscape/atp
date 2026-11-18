import test from 'node:test';
import assert from 'node:assert/strict';
import { validateManifestObject, validateCatalogObject, validateReservationObject, validateWebhookPayload } from '../dist/validator.js';

test('validateManifestObject: valid manifest returns valid: true', () => {
  const manifest = {
    atp_version: '1.0',
    name: 'Test Merchant',
    canonical_url: 'https://store.example.com/.well-known/atp.json',
    currency: 'USD',
    reservation_ttl_seconds: 600,
    endpoints: {
      inventory: 'https://store.example.com/atp/inventory',
      reserve: 'https://store.example.com/atp/reserve'
    }
  };

  const report = validateManifestObject(manifest);
  assert.equal(report.valid, true);
  assert.equal(report.issues.length, 0);
});

test('validateManifestObject: missing mandatory endpoints returns errors', () => {
  const manifest = {
    atp_version: '1.0',
    name: 'Invalid Merchant',
    canonical_url: 'https://store.example.com/.well-known/atp.json',
    currency: 'USD',
    reservation_ttl_seconds: 600,
    endpoints: {}
  };

  const report = validateManifestObject(manifest);
  assert.equal(report.valid, false);
  const errorFields = report.issues.map((i) => i.field);
  assert.ok(errorFields.includes('endpoints.inventory'));
  assert.ok(errorFields.includes('endpoints.reserve'));
});

test('validateReservationObject: verifies prefix and required fields', () => {
  const validRes = {
    reservation_id: 'res_test123',
    status: 'active',
    ttl_remaining_seconds: 590,
    total_cents: 2900
  };
  const r1 = validateReservationObject(validRes);
  assert.equal(r1.valid, true);

  const invalidRes = {
    reservation_id: 'bad_id',
    status: 'unknown',
    ttl_remaining_seconds: 10
  };
  const r2 = validateReservationObject(invalidRes);
  assert.equal(r2.valid, false);
});

test('validateWebhookPayload: requires atp.* event namespace', () => {
  const validWh = {
    id: 'evt_123',
    event: 'atp.order.completed',
    timestamp: '2026-11-19T00:00:00Z',
    data: { currency: 'USD', total_cents: 2900 }
  };
  assert.equal(validateWebhookPayload(validWh).valid, true);

  const invalidWh = {
    id: 'evt_456',
    event: 'custom.event',
    timestamp: '2026-11-19T00:00:00Z',
    data: {}
  };
  assert.equal(validateWebhookPayload(invalidWh).valid, false);
});
