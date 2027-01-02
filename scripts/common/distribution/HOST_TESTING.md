# Illustrator 画板信息检查实测手册

[操作规范](ACCEPTANCE.md) · [逐项案例](test-cases/components/artboard-audit.json) · [授权准备](RIGHTS.md)

## 本轮回归

`v03-r2` 使用第 4 版案例。核对 `verify`、`version-check` 和 `test-review`。已有匹配的空白任务时沿用其编号，首次准备才运行 `test-session`。核对来源、配方、ZIP 和案例摘要，任一不符即停止。三个历史修订的材料只供对照，禁止沿用旧结果、环境、证据或授权。获准后才能启动宿主。

与 r1 使用同一份 JSX，重新验收完整交付包。AI-16 自然缺倍率分支保持待测。核对随包声明、署名及校验清单，审批前禁止转交原包。

24 项均须单列。用 `node scripts/illustrator/tests/artboard-audit/test-artboard-audit.js --version 03 --probe` 生成单位探针。获准后先在真实宿主核查 mm、cm、m、非法单位依次为 1、10、1000、0。异常时停止，模拟不能代替真机。

按[回归对照表](../../illustrator/examples/artboard-audit/README.md)复查单位、容差、分组目标和重填提示。AI-16 分开记录已知倍率与自然缺倍率，缺倍率分支保留待测，整项不得提前通过。AI-19 手动复制脱敏六列原文，另附订单及容差用于联动。AI-21 在中文界面 150% 缩放下检查 18 行、同前缀尾号、滚动和末列。AI-22 核对两种关闭操作。保留脱敏目视证据，缺证据时注明待核。

## 开始前

本轮适用 `artboard-audit`，共 24 项，每项 1 次。从仓库根目录运行。以下查询不启动宿主、不安装、不登记结果。

```sh
python -IB scripts/common/distribution/build.py test-cases artboard-audit
python -IB scripts/common/distribution/build.py test-status artboard-audit
python -IB scripts/common/distribution/build.py test-review artboard-audit
python -IB scripts/common/distribution/build.py acceptance-summary artboard-audit
```

`test-status` 保留旧任务原貌。`test-review` 严格检查最新任务，只有 complete 返回零。旧任务没有逐次结果时显示 stale 和 legacy-session，不得补写旧表或直接登记通过。其他未加入[逐项策略](policies/host-review-v1.json)的组件沿用各自原有专项计划。

核对完整候选、试用副本及版本摘要。确认开始新一轮时才运行 `python -IB scripts/common/distribution/build.py test-session artboard-audit`。新任务追加到 `work/distribution/test-sessions/`，不覆盖历史。新建后以最近一份为准，原证据仍留存，当前快照可能需要重做。

## 操作与停止条件

先核对冻结 JSX 与测试输入。Node 模拟通过需单独按实际结果登记 simulation，不能代替真机。实际运行前另行确认。仅在可丢弃的合成副本中从 Illustrator 的“文件 → 脚本 → 其他脚本”选择已核验 JSX。使用包内 EXAMPLE.md，记录活动画板、矩形、名称、选区、图层和保存状态。若意外要求保存或修改文档，取消并停止，不执行保存或撤销。缺少大画布或特定倍率条件时保留该项待测。

## 填写与复核

1. 保留生成的 Markdown、候选身份、摘要、任务号和案例键不变。按 `REVIEW.md` 执行。四项总体结论在 `RESULT.json` 的 `results` 填写。正常、异常、恢复、隔离四类都须核对。异常输入被正确拒绝才算符合预期。
2. `ENVIRONMENT.json` 填 host、version、environment、sample 四个代号。`CASE_RESULTS.json` 的 environment 补充 testedOn（YYYY-MM-DD）及 os、canvas、units、language（系统、画布类型、单位、界面语言）。实际版本与条件仅代表本轮，不能外推到其他环境。代号限小写英文、数字、点及连字符，首字符为字母或数字，最多 48 位。
3. 按 runs 原有编号逐次填写 result 与 observed。结果为 pending、passed 或 failed。observed 是脱敏观察代号。在任务的 `evidence/ai-07-1.txt` 这样的同名文件记录输入、预期、实测和恢复对照，每次一份非空 UTF-8 文本，最多 64 KiB。不得包含个人身份、客户资料、路径、密钥。缺测不得填通过。
4. 再查 `test-review`。waiting 列出缺结论、观察代号或附件的次数，failed 列出失败次数，missingEnvironment 列出环境缺项。invalid 时核对字段与附件，stale 时另建新任务。失败保留原件，先排查再复测。
5. complete 只代表逐项材料完整且所填结果通过。按[证据流程](ACCEPTANCE.md)另行登记 host 与 manualReview，分别绑定正式摘要和脱敏附件。host 摘要的四个环境代号必须与 ENVIRONMENT.json 相同，人工评审须匹配 sample。正式记录绑定当次任务、案例和附件摘要，换任务或改附件会使当前证据检查失败。同一候选每次登记通过均须为该阶段另取全新证据编号，换任务后不可重新绑定旧编号。跨版本也须重新验收。

## 汇总

`acceptance-summary` 默认只读。追加 `--save` 时才在 `work/distribution/acceptance-summary/artboard-audit/` 生成 SUMMARY.md、STATUS.json、BLOCKERS.md 及刷新校验清单。手改的报告不覆盖。汇总区分已登记阶段、证据是否有效、试用、授权和审批缺口。若结果与证据状态不一致，先处理阻断项。查询成功不表示通过，不得据此发布。
