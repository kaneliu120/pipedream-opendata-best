import assert from "node:assert/strict";

// Actions must have: key, name, description, version, type="action", props, run
const ACTION_REQUIRED_KEYS = ["key", "name", "description", "version", "type", "props", "run"];

async function testAction(path, label) {
  const mod = await import(path);
  const action = mod.default;

  for (const key of ACTION_REQUIRED_KEYS) {
    assert.ok(action[key] !== undefined, `${label}: missing "${key}"`);
  }
  assert.equal(action.type, "action", `${label}: type must be "action"`);
  assert.ok(action.key.startsWith("opendata_best-"), `${label}: key must start with "opendata_best-"`);
  assert.ok(typeof action.run === "function", `${label}: run must be a function`);
  assert.ok(action.props.opendata_best, `${label}: must have opendata_best prop`);

  console.log(`  ✓ ${label}`);
}

console.log("Actions:");
await testAction("../components/opendata_best/actions/search-records/search-records.mjs", "search-records");
await testAction("../components/opendata_best/actions/screen-sanctions/screen-sanctions.mjs", "screen-sanctions");
await testAction("../components/opendata_best/actions/lookup-company/lookup-company.mjs", "lookup-company");
await testAction("../components/opendata_best/actions/verify-provider/verify-provider.mjs", "verify-provider");

export {};
