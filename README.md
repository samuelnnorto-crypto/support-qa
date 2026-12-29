# Support QA · Order regression tests / 客服订单回归测试

A customer asks twice about a $32 refund. Did the system issue 32 or 64 dollars? Inspect the reply alongside the order record, fix the duplicate and replay the same scenario.

客户重复询问一笔 32 美元的退款，系统最终退了 32 还是 64 美元？将客服回复与订单记录对照，修复重复退款，再重放同一个场景。

[Open interactive demo](https://samuelnnorto-crypto.github.io/support-qa/) · [One-page PDF](docs/Support-QA.pdf) · [Offline HTML](https://raw.githubusercontent.com/samuelnnorto-crypto/support-qa/main/index.html)<br>
[打开中文演示](https://samuelnnorto-crypto.github.io/support-qa/#zh) · [英文介绍单页](docs/Support-QA.pdf) · [离线 HTML](https://raw.githubusercontent.com/samuelnnorto-crypto/support-qa/main/index.html)

![A duplicate refund before and after the regression fix / 重复退款修复前后的字段核对](docs/refund.svg)

## Run a regression check · 复现与回归

Choose S01. The first run records two refunds for one request identifier. Use **Apply fix & retest** to enable the duplicate check and verify a single $32 entry. Try **Reintroduce fault**, then fix all four seeded cases and export the test register.

选择 S01。初测时，同一请求编号产生两笔退款。点击“修正本项并复测”启用去重，核实仅有一笔 32 美元的记录。可以重新引入故障，再全部修正并导出测试表。

[Initial run](examples/Initial-EN.csv) · [Retest](examples/Retest-EN.csv)<br>
[中文初测表](examples/Initial-ZH.csv) · [中文复测表](examples/Retest-ZH.csv)

## What is tested · 测试范围

Eight [local scenarios](src/cases.js) check duplicate refunds, transfer to a human, address changes, expired offers, opt-outs, inventory, callback time zones and ambiguous cancellations. Four seeded faults can be toggled independently. The tests exercise all 16 combinations and compare the exported English and Chinese CSV files with the included examples.

八个[本地场景](src/cases.js)覆盖重复退款、转人工、改址、优惠到期、退订、库存、回电时区和取消歧义。四个故障可以独立开关。自动测试覆盖 16 种组合，并将实际导出的中英文 CSV 与仓库样例逐份对照。

The change from four passes to eight is a controlled demonstration. The code checks simulated event fields. The bilingual replies are scripted for manual review. No external model, payment service or customer account is connected.

从四项通过到八项通过是受控演示。程序校验模拟的事件字段，中英双语回复为预写文案，供人工审阅。没有连接外部模型、支付服务或客户账户。

## Run and verify · 运行与验证

Save the linked HTML file or download the repository and open `index.html` in a modern browser. The self-contained demo runs offline. Select 中文 to switch languages.

可将上方 HTML 链接另存为文件，或下载仓库后用现代浏览器打开 `index.html`。页面可以离线运行，点击右上角的中文按钮切换语言。

The [source](src) includes all local assets needed to build the page. The checks use Node.js built-ins. Tested on Windows with Python 3.12 and Node.js 24.

构建网页所需的[源码](src)和资源均已包含。测试只用 Node.js 内置模块。已在 Windows 上使用 Python 3.12 和 Node.js 24 验证。

```sh
python build.py
python build.py --check
node tests/check.cjs
```

## Project notes · 项目说明

Independent, AI-assisted portfolio study. The embedded fonts and their [license notices](licenses) are included in the bundle.

独立作品演示，开发过程使用 AI 辅助。网页内嵌字体及其[许可声明](licenses)。
