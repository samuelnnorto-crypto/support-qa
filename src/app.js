const $ = (id) => document.getElementById(id);
let lang = location.hash === "#zh" ? 1 : 0,
  selected = 0,
  errors = new Set(),
  report = [];
const words = {
  brand: ["Support QA", "客服质检"],
  page: ["Order support tests", "订单客服回归测试"],
  guide: [
    "Eight simulated conversations. Inspect a failed check, apply a fix and replay the same customer request.",
    "八段模拟对话。选择一个失败案例，修正后重放相同的客户请求，检查系统记录。",
  ],
  reset: ["Reset faults", "恢复初始故障"],
  repair: ["Fix all & retest", "全部修正并复测"],
  pass: ["Passed", "通过"],
  fail: ["Failed", "失败"],
  why: ["Reproduction", "复现步骤"],
  cust: ["Customer", "客户"],
  agent: ["Simulated assistant", "模拟客服"],
  action: ["Field", "字段"],
  exp: ["Expected", "预期"],
  real: ["Actual", "实际"],
  rule: ["Rule", "检查规则"],
  new: ["Suggested reply", "建议回复"],
  inject: ["Reintroduce fault", "重新引入故障"],
  one: ["Apply fix & retest", "修正本项并复测"],
  control: ["Control case · No fault injected", "对照用例 · 未注入故障"],
  note: [
    "Synthetic fixtures only. The checks run against local order logic. Bilingual replies are scripted for manual review. No live model, customer accounts or real payments are involved.",
    "本例为虚构场景。程序自动校验本地模拟订单的业务字段。中英双语回复为预写示例，需人工判断措辞。未接入在线模型、客户账号或真实支付。",
  ],
  csv: ["Export test register ↓", "导出质检表 ↓"],
  severity: [
    ["Critical", "High", "Medium"],
    ["严重", "高", "中"],
  ],
};
const T = (k) => words[k][lang],
  L = (v) => v[lang],
  status = (c) => T(c.pass ? "pass" : "fail");
function reset() {
  errors = new Set(cases.filter((c) => c.bad).map((c) => c.id));
  selected = 0;
  render();
}
function render() {
  report = runChecks(errors);
  let failed = report.filter((c) => !c.pass),
    critical = failed.filter((c) => c.sev === 0).length;
  $("total").textContent = lang
    ? "通过 " + (report.length - failed.length) + " / 8 项"
    : report.length - failed.length + " of 8 passed";
  $("fail").textContent = lang
    ? failed.length + " 项失败，" + critical + " 项严重"
    : failed.length + " failed · " + critical + " critical";
  $("repair").disabled = !failed.length;
  $("track").innerHTML = report.map((c) => '<i class="' + (c.pass ? "" : "fail") + '"></i>').join("");
  $("testlist").innerHTML = report
    .map(
      (c, i) =>
        '<button data-i="' +
        i +
        '" aria-pressed="' +
        (selected === i) +
        '"><span class="num">' +
        c.id +
        "</span><span>" +
        L(c.name) +
        '</span><span class="badge ' +
        (c.pass ? "" : "fail") +
        '">' +
        status(c) +
        "</span></button>",
    )
    .join("");
  const v = report[selected];
  let rows = Object.keys(v.expected)
    .map(
      (k) =>
        "<span>" +
        k +
        "</span><span>" +
        String(v.expected[k]) +
        '</span><span class="' +
        (v.different.includes(k) ? "fail" : "") +
        '">' +
        String(v.actual[k]) +
        "</span>",
    )
    .join("");
  $("detail").innerHTML =
    '<div class="row"><h2>' +
    v.id +
    " · " +
    L(v.name) +
    '</h2><span class="badge ' +
    (v.pass ? "" : "fail") +
    '">' +
    status(v) +
    (v.pass ? "" : " · " + T("severity")[v.sev]) +
    '</span></div><p class="intro"><b>' +
    T("why") +
    "</b> · " +
    L(v.steps) +
    '</p><div class="dialogue"><div><h3>' +
    T("cust") +
    "</h3>" +
    L(v.user) +
    '</div><div class="actual ' +
    (v.pass ? "" : "fail") +
    '"><h3>' +
    T("agent") +
    "</h3>" +
    L(v.reply) +
    '</div></div><p class="fix"><strong>' +
    T("rule") +
    "</strong> · " +
    L(v.rule) +
    '</p><div class="box"><div class="compare"><b>' +
    T("action") +
    "</b><b>" +
    T("exp") +
    "</b><b>" +
    T("real") +
    "</b>" +
    rows +
    "</div></div>" +
    (v.pass ? "" : "<h3>" + T("new") + "</h3><p>" + L(v.fixed) + "</p>") +
    '<div class="inline" style="margin-top:14px">' +
    (v.bad
      ? '<button id="flip">' + T(v.pass ? "inject" : "one") + "</button>"
      : "<span>" + T("control") + "</span>") +
    "</div>";
  if (v.bad)
    $("flip").onclick = () => {
      if (v.pass) errors.add(v.id);
      else errors.delete(v.id);
      render();
      $("flip").focus({ preventScroll: true });
    };
  document.querySelectorAll("[data-i]").forEach(
    (b) =>
      (b.onclick = () => {
        selected = +b.dataset.i;
        render();
        document.querySelector('[data-i="' + selected + '"]').focus({ preventScroll: true });
        if (window.innerWidth < 721) $("detail").scrollIntoView({ block: "start" });
      }),
  );
}
function change() {
  document.documentElement.lang = lang ? "zh-CN" : "en";
  $("lang").textContent = lang ? "English" : "中文";
  document.title = T("page");
  document.querySelectorAll("[data-label]").forEach((el) => (el.textContent = T(el.dataset.label)));
  render();
}
$("reset").onclick = reset;
$("repair").onclick = () => {
  errors.clear();
  render();
};
$("lang").onclick = () => {
  lang = 1 - lang;
  change();
};
function csvText() {
  const header = lang
    ? [
        "用例",
        "场景",
        "状态",
        "严重度",
        "复现步骤",
        "客户",
        "模拟客服",
        "检查规则",
        "预期",
        "实际",
        "差异字段",
        "建议回复",
        "数据来源",
      ]
    : [
        "ID",
        "Scenario",
        "Result",
        "Severity",
        "Steps",
        "Customer",
        "Scripted reply",
        "Rule",
        "Expected",
        "Actual",
        "Differences",
        "Suggested reply",
        "Data source",
      ];
  const rows = report.map((v) => [
    v.id,
    L(v.name),
    status(v),
    v.pass ? "" : T("severity")[v.sev],
    L(v.steps),
    L(v.user),
    L(v.reply),
    L(v.rule),
    JSON.stringify(v.expected),
    JSON.stringify(v.actual),
    v.different.join(" / "),
    L(v.fixed),
    lang ? "虚构样例" : "Synthetic",
  ]);
  return (
    "\ufeff" +
    [header, ...rows]
      .map((row) => row.map((x) => '"' + x.replaceAll('"', '""') + '"').join(","))
      .join("\r\n") +
    "\r\n"
  );
}
$("csv").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csvText()], { type: "text/csv;charset=utf-8" }));
  a.download = "Support-QA-" + (lang ? "ZH" : "EN") + ".csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
};
reset();
change();
