import assert from "node:assert/strict";

// Sources must have: key, name, description, version, dedupe, props (with db + timer), hooks, methods.generateMeta, run
// Sources must NOT have: type
const SOURCE_REQUIRED_KEYS = ["key", "name", "description", "version", "dedupe", "props", "hooks", "methods", "run"];

async function testSource(path, label) {
  const mod = await import(path);
  const source = mod.default;

  for (const key of SOURCE_REQUIRED_KEYS) {
    assert.ok(source[key] !== undefined, `${label}: missing "${key}"`);
  }
  assert.ok(!("type" in source), `${label}: sources must NOT have a "type" property`);
  assert.equal(source.dedupe, "unique", `${label}: dedupe must be "unique"`);
  assert.ok(source.key.startsWith("opendata_best-"), `${label}: key must start with "opendata_best-"`);
  assert.ok(typeof source.run === "function", `${label}: run must be a function`);
  assert.ok(source.props.opendata_best, `${label}: must have opendata_best prop`);
  assert.equal(source.props.db, "$.service.db", `${label}: db prop must be "$.service.db"`);
  assert.ok(source.props.timer, `${label}: must have timer prop`);
  assert.equal(source.props.timer.type, "$.interface.timer", `${label}: timer type must be "$.interface.timer"`);
  assert.ok(typeof source.hooks.deploy === "function", `${label}: hooks.deploy must be a function`);
  assert.ok(typeof source.methods.generateMeta === "function", `${label}: methods.generateMeta must be a function`);

  // Verify generateMeta shape with a mock item
  const mockItem = {
    item_id: "test-uuid-1234",
    collected_at: "2024-03-15T12:00:00+00:00",
    title: "Test Title",
    name: "Test Name",
    product_description: "Test Drug",
  };
  const meta = source.methods.generateMeta(mockItem);
  assert.ok(meta.id, `${label}: generateMeta must return id`);
  assert.ok(meta.summary, `${label}: generateMeta must return summary`);
  assert.ok(typeof meta.ts === "number", `${label}: generateMeta must return numeric ts`);

  console.log(`  ✓ ${label}`);
}

console.log("Sources:");
await testSource("../components/opendata_best/sources/new-procurement/new-procurement.mjs", "new-procurement");
await testSource("../components/opendata_best/sources/new-sanctions-listing/new-sanctions-listing.mjs", "new-sanctions-listing");
await testSource("../components/opendata_best/sources/new-drug-recall/new-drug-recall.mjs", "new-drug-recall");

export {};
