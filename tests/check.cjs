const assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path");
const load = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const evalSrc = (f, k) => Function(load(f) + "\nreturn {" + k + "}")();
let { cases, runChecks } = evalSrc("src/cases.js", "cases,runChecks");
assert.equal(cases.length, 8);
for (let mask = 0; mask < 16; mask++) {
  let toggles = new Set(
    cases
      .slice(0, 4)
      .filter((c, i) => mask & (1 << i))
      .map((c) => c.id),
  );
  const outcomes = runChecks(toggles);
  for (let row of outcomes) {
    assert.equal(row.pass, !toggles.has(row.id));
    if (!row.pass) {
      assert.deepEqual(row.actual, row.bad);
      assert.ok(row.different.length >= 1);
    } else assert.deepEqual(row.actual, row.expected);
  }
}
console.log("Support logic tested all 16 fault combinations, 8 scenarios each");

// Check the shipped HTML with a small in-memory DOM for the export functions.
const src = load("index.html").split("<script>")[1].split("</script>")[0];
const ctx = { fx: { value: "7.20" }, days: { value: "28" } };
const elem = (id) => ctx[id] ?? (ctx[id] = {});
function get(id) {
  return Object.assign(elem(id), {
    checkValidity: () => true,
    classList: { toggle() {} },
    setAttribute() {},
  });
}
const doc = {
  getElementById: get,
  documentElement: {},
  querySelectorAll() {
    return [];
  },
};
const code = Function(
  "document",
  "location",
  "window",
  src + "\nreturn {csvText}",
)(doc, { hash: "" }, { addEventListener() {} });
function matchFile(tag) {
  const data = code.csvText();
  assert.equal(data.charCodeAt(0), 65279);
  assert.equal(data, load("examples/" + tag + ".csv"));
}
matchFile("Initial-EN");
get("repair").onclick();
matchFile("Retest-EN");
get("lang").onclick();
get("reset").onclick();
matchFile("Initial-ZH");
get("repair").onclick();
matchFile("Retest-ZH");
console.log("English and Chinese CSV examples match the actual exports.");
