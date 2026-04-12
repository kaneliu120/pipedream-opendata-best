#!/usr/bin/env node
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));

let passed = 0;
let failed = 0;

async function runSuite(name, filePath) {
  console.log(`\n=== ${name} ===`);
  try {
    await import(filePath);
    passed++;
  } catch (err) {
    console.error(`  ✗ FAILED: ${err.message}`);
    failed++;
  }
}

await runSuite("Action Tests", "./actions.test.mjs");
await runSuite("Source Tests", "./sources.test.mjs");

console.log(`\n${"─".repeat(40)}`);
if (failed === 0) {
  console.log(`✅ All tests passed`);
  process.exit(0);
} else {
  console.log(`❌ ${failed} suite(s) failed`);
  process.exit(1);
}
