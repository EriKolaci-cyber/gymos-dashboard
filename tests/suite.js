/** Minimal test runner without dependencies. Works in the browser (tests/index.html) and in Node (tests/run.mjs). */
"use strict";
class TestSuite {
  static cases = [];
  static async run() {
    const results = [];
    for (const { name, body } of TestSuite.cases) {
      try { await body(); results.push({ name, ok: true }); }
      catch (error) { results.push({ name, ok: false, message: error.message }); }
    }
    return results;
  }
}
const test = (name, body) => TestSuite.cases.push({ name, body });
const equal = (actual, expected) => {
  const a = JSON.stringify(actual), e = JSON.stringify(expected);
  if (a !== e) throw new Error(`expected ${e}, got ${a}`);
};
const throws = body => {
  try { body(); } catch (error) { return; }
  throw new Error("expected an error");
};
