import test from 'node:test';
import assert from 'node:assert/strict';
import schemaCheck from '../api/schema-check.js';
import { samples } from '../projects/iss-track.js';

function compare(body) {
  return schemaCheck.fetch(new Request('https://example.org/api/schema-check', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }));
}

test('a possible rename stays separate from a type change', async () => {
  const response = await compare({
    expected: { email: 'string', active: 'boolean', id: 'string' },
    incoming: { contact_email: 'string', active: 'string', id: 'string' },
  });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    missing: [{ field: 'email', type: 'string' }],
    added: [{ field: 'contact_email', type: 'string' }],
    changed: [{ field: 'active', expected: 'boolean', incoming: 'string' }],
  });
});

test('changing field order alone leaves the contracts equivalent', async () => {
  const response = await compare({
    expected: { id: 'string', active: 'boolean' },
    incoming: { active: 'boolean', id: 'string' },
  });
  assert.deepEqual(await response.json(), { missing: [], added: [], changed: [] });
});

test('the API rejects invalid schemas and identifies the side to correct', async () => {
  for (const incoming of [null, [], {}, { id: 'unsupported' }, { 'bad name': 'string' }]) {
    const response = await compare({ expected: { id: 'integer' }, incoming });
    assert.equal(response.status, 400);
    assert.match((await response.json()).error, /Incoming contract/);
  }
});

test('the archived ISS samples cover one 93-minute orbit in time order', () => {
  assert.equal(samples.length, 121);
  assert.equal(samples[60][0], '2026-09-01T04:13:20Z');
  const times = samples.map(([time]) => Date.parse(time));
  assert.equal(Math.round((times.at(-1) - times[0]) / 60000), 93);
  for (let i = 1; i < times.length; ++i) {
    assert.ok([46, 47].includes((times[i] - times[i - 1]) / 1000));
  }
});

test('the replay spans one eastbound map crossing with valid positions and units', () => {
  let crossings = 0;
  for (const [i, [, lat, lon, altitude, speed]] of samples.entries()) {
    assert.ok(Math.abs(lat) <= 52 && Math.abs(lon) <= 180);
    assert.ok(altitude > 390 && altitude < 460);
    assert.ok(speed > 7 && speed < 8);
    if (i === 0) continue;
    const delta = lon - samples[i - 1][2];
    if (delta < -180) crossings++;
    const eastward = (delta + 360) % 360;
    assert.ok(eastward > 0 && eastward < 6);
  }
  assert.equal(crossings, 1);
});
