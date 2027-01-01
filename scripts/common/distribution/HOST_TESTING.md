# Illustrator 画板信息检查实测手册

[操作规范](ACCEPTANCE.md) · [逐项案例](test-cases/components/artboard-audit.json) · [授权准备](RIGHTS.md)

## 本轮回归

`v02-r1` 使用第 2 版案例。先用 `test-review` 核对已有任务、候选与案例摘要。已有本轮待填任务时继续使用，避免重复创建。`v01-r1` 的失败材料仅用于定位问题。新任务必须重新采集环境、结果和证据。

先用 `node scripts/illustrator/tests/artboard-audit/test-artboard-audit.js --version 02 --probe` 输出单位诊断代码。仅在获准启动真实宿主后，先独立检查 mm、cm、m、非法单位依次为 1、10、1000、0。异常时停止，探针不能代替正式检查。

按[回归对照表](../../illustrator/examples/artboard-audit/README.md)交叉核对表格、文本及原始面板。优先核对 AI-02、03、07、10 至 16、19。AI-16 的缺倍率分支没有真实环境时保留待测。AI-21 另查长名称和末列。复测仍须覆盖全部 24 项。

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
