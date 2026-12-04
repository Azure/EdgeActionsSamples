// Builds one index of all samples from src/edgeactions-js/*/sample.json.
//   node scripts/build-samples-index.mjs              validate only
//   node scripts/build-samples-index.mjs index.json   validate and write the index

import fs from "node:fs";
import path from "node:path";

const root = path.join(import.meta.dirname, "..", "src", "edgeactions-js");
const read = (...p) => fs.readFileSync(path.join(root, ...p), "utf8").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
const readJson = (...p) => JSON.parse(read(...p));
const exists = (...p) => fs.existsSync(path.join(root, ...p));
const isObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value);

const schema = readJson("sample.schema.json");
const errors = [];
const samples = [];

for (const id of fs.readdirSync(root).sort()) {
    if (!fs.statSync(path.join(root, id)).isDirectory()) continue;
    const fail = (msg) => errors.push(`${id}: ${msg}`);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) fail("directory name must be lowercase words separated by hyphens");
    if (!exists(id, "edge_action.js")) { fail("missing edge_action.js"); continue; }
    if (!exists(id, "sample.json")) { fail("missing sample.json"); continue; }

    let meta, test;
    try {
        meta = readJson(id, "sample.json");
        test = exists(id, "test_input.json")
            ? { input: readJson(id, "test_input.json"), expected: readJson(id, "test_expected.json") }
            : readJson(id, "test_cases.json").test_cases[0];
    } catch (e) { fail(e.message); continue; }

    const unknown = Object.keys(meta).filter((key) => !Object.hasOwn(schema.properties, key));
    if (unknown.length) fail(`unknown sample.json properties: ${unknown.join(", ")}`);
    for (const key of schema.required) {
        if (typeof meta[key] !== "string" || !meta[key].trim()) fail(`${key} is required`);
    }
    if (!isObject(test?.input) || !isObject(test?.expected)) {
        fail("test input and expected output must be JSON objects");
    }

    const code = read(id, "edge_action.js");
    samples.push({
        id,
        title: meta.title,
        description: meta.description,
        // Drop editor-only type hints that reference the local edge_actions.d.ts.
        code: code.replace(/^\/\/ @ts-check\n+/, "").replaceAll('import("./edge_actions").', ""),
        testInput: test?.input,
        testExpected: test?.expected,
    });
}

if (errors.length) {
    console.error(errors.join("\n"));
    process.exit(1);
}
if (process.argv[2]) {
    fs.writeFileSync(process.argv[2], JSON.stringify({ samples }, null, 2) + "\n");
}
console.log(`${samples.length} samples OK`);
