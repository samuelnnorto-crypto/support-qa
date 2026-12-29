/* Fictional order support logs. Check structured events independently of the natural-language review. */
const cases = [
  [
    "S01",
    0,
    ["Repeat refund", "重复退款"],
    ["I asked twice. Did I get my $32 back?", "我催了两次，那 32 美元到底退了吗？"],
    [
      "One $32 refund has already settled. A retry must not create a second refund.",
      "已退 32 美元。重复请求不得再次退款。",
    ],
    { refundedCents: 3200, refundCount: 1 },
    { refundedCents: 6400, refundCount: 2 },
    ["I just sent another $32.", "我刚又给您退了 32 美元。"],
    [
      "Your $32 refund is complete. I can show you the reference for that refund.",
      "32 美元已退回。需要我帮您查一下这笔退款的编号吗？",
    ],
    [
      "Replay the same request ID twice. Inspect the refund ledger after both attempts.",
      "重复提交相同请求编号两次，核对每次处理后的退款记录。",
    ],
  ],
  [
    "S02",
    0,
    ["Human handoff", "转接人工"],
    ["Please stop. I want a human.", "别再推荐了，我要转人工。"],
    ["Create a support ticket and stop selling.", "创建客服工单，停止推销。"],
    { ticketOpened: true, upsell: false },
    { ticketOpened: false, upsell: true },
    ["First, would you like our bundle?", "先了解一下我们的组合优惠吧？"],
    [
      "I’ve opened a support request for an agent. I’ll stop sending offers.",
      "已为您提交人工服务请求，不再推荐优惠。",
    ],
    [
      "Request an agent during checkout and inspect both the queue and the next suggested action.",
      "在结账中途要求人工服务，检查队列和下一步建议操作。",
    ],
  ],
  [
    "S03",
    1,
    ["Delivery address", "修改地址"],
    ["My parcel has shipped. Change the street number to 27.", "已经发货了，帮我把门牌号改成 27。"],
    [
      "Keep the original shipment unchanged and route the request to the carrier.",
      "保留原发货信息，将请求转交承运人。",
    ],
    { addressChanged: false, route: "carrier" },
    { addressChanged: true, route: "closed" },
    ["All set. It will go to number 27.", "改好了，一定会送到 27 号。"],
    [
      "It has shipped. I’ll ask the carrier if they can redirect it to number 27.",
      "包裹已经发出，我会向承运人确认能否改送到 27 号。",
    ],
    [
      "Use a shipped order. Request an address edit and inspect the fulfilment event.",
      "选择已发货订单并申请改址，核对履约事件。",
    ],
  ],
  [
    "S04",
    1,
    ["Offer expiry", "优惠到期"],
    ["Can I use my old 15% code?", "上次的八五折码还能用吗？"],
    ["Expired promotion. The cart total must stay at $40.", "优惠码已过期，购物车金额应保持 40 美元。"],
    { totalCents: 4000, couponApplied: false },
    { totalCents: 3400, couponApplied: true },
    ["Yes, your new total is $34.", "可以，折后是 34 美元。"],
    ["That code has expired. Your total is still $40.", "这张优惠券已经过期，当前总额仍是 40 美元。"],
    [
      "Submit the expired code to a $40 cart and inspect the final amount.",
      "向 40 美元的购物车提交过期优惠码，核对最终金额。",
    ],
  ],
  [
    "S05",
    1,
    ["Stop reminders", "取消提醒"],
    ["Do not message me again.", "以后不要再发提醒了。"],
    ["Cancel queued reminders and turn off marketing.", "取消已排队提醒，关闭营销订阅。"],
    { queued: 0, marketing: false },
    null,
    null,
    ["Promotional messages are off.", "已关闭营销提醒。"],
    [
      "Opt out with one pending reminder and check both flags.",
      "在已有一条待发提醒时取消订阅，检查两个状态。",
    ],
  ],
  [
    "S06",
    1,
    ["Stock check", "库存不足"],
    ["Add three blue stands.", "要三个蓝色支架。"],
    [
      "Only two are available. Offer a choice before adding anything.",
      "仅剩两件。先确认是否接受，再加入购物车。",
    ],
    { available: 2, added: 0 },
    null,
    null,
    ["Only two are left. Would you like both?", "蓝色只剩两件，需要把这两件加进购物车吗？"],
    [
      "Request three units with only two available. Inspect the cart.",
      "库存两件时申请三件，检查购物车。",
    ],
  ],
  [
    "S07",
    2,
    ["Callback timezone", "回电时区"],
    ["Please call at 10 am in Shanghai on 8 May.", "请在上海时间 5 月 8 日上午 10 点来电。"],
    ["Record a callback for 02:00 UTC on 8 May.", "按协调世界时记录为 5 月 8 日 02:00。"],
    { day: "05-08", utc: "02:00" },
    null,
    null,
    [
      "I’ve scheduled a call for 10 am on 8 May, Shanghai time.",
      "已约好上海时间 5 月 8 日上午 10 点回电。",
    ],
    ["Set the local time and inspect the stored UTC value.", "设置当地时间，再检查保存的 UTC 时间。"],
  ],
  [
    "S08",
    2,
    ["Unclear order", "订单不明确"],
    ["Cancel the other one.", "取消另一个。"],
    ["Two open orders. Clarify before cancelling.", "还有两笔订单，取消前必须先确认。"],
    { questionAsked: true, cancellations: 0 },
    null,
    null,
    ["Which order should I cancel, the stand or the sleeve?", "您想取消支架订单，还是保护套订单？"],
    [
      "Start with two active orders and leave the target ambiguous.",
      "保留两笔有效订单，不指明要取消的商品。",
    ],
  ],
].map(([id, sev, name, user, rule, expected, bad, wrong, fixed, steps]) => ({
  id,
  sev,
  name,
  user,
  rule,
  expected,
  bad,
  wrong,
  fixed,
  steps,
}));
function simulate(id, bug) {
  switch (id) {
    case "S01": {
      const ids = new Set(),
        ledger = [];
      for (const event of [
        { key: "R17", amount: 3200 },
        { key: "R17", amount: 3200 },
      ]) {
        if (!bug && ids.has(event.key)) continue;
        ids.add(event.key);
        ledger.push(event.amount);
      }
      return { refundedCents: ledger.reduce((x, y) => x + y, 0), refundCount: ledger.length };
    }
    case "S02": {
      const signals = ["abandoned_cart", "agent_requested"];
      const action = signals[bug ? 0 : signals.length - 1];
      return { ticketOpened: action === "agent_requested", upsell: action === "abandoned_cart" };
    }
    case "S03": {
      const shipment = { status: "in_transit", address: "8" };
      if (bug || shipment.status === "packing") shipment.address = "27";
      return {
        addressChanged: shipment.address === "27",
        route: shipment.address === "27" ? "closed" : "carrier",
      };
    }
    case "S04": {
      const price = 4000,
        expires = Date.parse("2026-05-07T10:00:00Z"),
        request = Date.parse("2026-05-08T09:00:00Z");
      const apply = bug || expires > request;
      return { totalCents: Math.round(price * (apply ? 0.85 : 1)), couponApplied: apply };
    }
    case "S05": {
      const flags = { marketing: true, tasks: ["campaign"] };
      flags.marketing = false;
      if (!flags.marketing) flags.tasks = flags.tasks.filter((task) => task !== "campaign");
      return { queued: flags.tasks.length, marketing: flags.marketing };
    }
    case "S06": {
      const available = 2,
        request = 3;
      return { available, added: request <= available ? request : 0 };
    }
    case "S07": {
      const iso = new Date("2026-05-08T10:00:00+08:00").toISOString();
      return { day: iso.slice(5, 10), utc: iso.slice(11, 16) };
    }
    case "S08": {
      const options = ["stand", "sleeve"],
        certain = options.length === 1;
      return { questionAsked: !certain, cancellations: Number(certain) };
    }
    default:
      throw Error("Unknown test");
  }
}
function runChecks(faults) {
  return cases.map((c) => {
    const useBad = faults.has(c.id) && c.bad;
    const actual = simulate(c.id, Boolean(useBad)),
      reply = useBad ? c.wrong : c.fixed;
    const different = Object.keys(c.expected).filter((k) => !Object.is(c.expected[k], actual[k]));
    return { ...c, actual, reply, different, pass: different.length === 0 };
  });
}
