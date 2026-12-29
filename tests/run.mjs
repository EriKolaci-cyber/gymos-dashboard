// Runs the tests in Node: node tests/run.mjs
import { readFileSync } from "node:fs";
import vm from "node:vm";

const root = new URL("../", import.meta.url);
const page = readFileSync(new URL("tests/index.html", root), "utf8");
// The browser page is the single list of files to load.
const files = [...page.matchAll(/<script src="([^"]+)"/g)].map(match => new URL(match[1], new URL("tests/", root)));

const context = vm.createContext({ console, setTimeout, clearTimeout });
for (const file of files) vm.runInContext(readFileSync(file, "utf8"), context, { filename: file.pathname });

const results = await vm.runInContext("TestSuite.run()", context);
for (const r of results) console.log(`${r.ok ? "ok  " : "FAIL"} ${r.name}${r.ok ? "" : ` (${r.message})`}`);
const failed = results.filter(r => !r.ok).length;
console.log(`\n${results.length - failed} passed, ${failed} failed`);
process.exitCode = failed || !results.length ? 1 : 0;
