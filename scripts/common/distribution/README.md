# 本地分发工具 · 1.9.1

[下载与试用](../docs/DOWNLOAD.md) · [组件清单](packages.json) · [测试](tests/test_build.py)

[正式包格式与限制性授权审批](RELEASE.md)说明格式 3 的原包验收、人工审批和离线交付。旧配方与现有候选保持不变。

在本仓根目录运行。推荐 Python 3.10 或更高版本，只用标准库。Git 克隆还需要本地 Git 和锁定提交的完整对象。解压的源码目录可不安装 Git，但必须包含与清单摘要一致的全部输入。构建、检查和验证均可离线运行。

## 限制性授权核对

[用途与授权说明](RIGHTS.md)区分发布方依据、个人使用、项目交付和向他人转发。`rights-profile` 默认只读，加 `--example` 可在不填表的情况下查看示例。`rights-profile-check` 只检查受限范围的依据，不能替代 `rights-check`、`license-check` 或发布审批。当前候选的授权仍待核。

## 原创候选实测准备

见[真机案例与汇总](HOST_TESTING.md)和[逐用途授权](RIGHTS.md)。本地查询不会创建验收结论、启动软件或发布。

## 开发与授权

先读[隔离开发、版本复建和授权核对](DEVELOPMENT.md)。用 `sandbox` 创建空白实验目录，`version-check` 检查现有历史，`rights` 查看逐用途缺口。实际入口和本地工作目录分开维护。

## 登记、验收与交付预演

先读[本地预演指南](REHEARSAL.md)。`init` 与 `inspect` 用于新组件草稿，`readiness` 与 `evidence` 核对验收条件，`prepare` 生成本地交付副本，`history` 和 `release-plan` 复核版本、阻断原因和预计文件。所有候选继续关闭发布。

## 专项验收与交付复核

先读[专项验收与证据填写](ACCEPTANCE.md)和[来源、交付与版本复核](GOVERNANCE.md)。`standards`、`risk` 只查询规范和分级。`trial` 只在新目录还原候选。`release-check` 检查人工审批条件，不会对外发布。

## 最短流程

```sh
python -IB scripts/common/distribution/build.py list
python -IB scripts/common/distribution/build.py check
python -IB scripts/common/distribution/build.py build artboard-rename
python -IB scripts/common/distribution/verify.py artboard-rename
```

不加参数运行 `build.py` 可打开中文菜单。`check` 在内存构建所有试点与合集，并在临时目录逐一解包比对。输出中会单列暂缓项目及原因。

| 操作 | 在 `build.py` 后追加 | 说明 |
| --- | --- | --- |
| 单项 | `build western-text-format` | 生成另一项试用包 |
| 合集 | `bundle illustrator` | 按清单组合两个试点，保留各自使用说明 |
| 指定文件 | `verify artboard-rename "候选包.zip"` | 文件名可变，内容必须与当前配方和来源逐字节一致 |
| 查记录 | `report artboard-rename` | 复核磁盘上的包、校验值和报告，再显示详情 |

## 输出与可信范围

在 `work/distribution/` 下，`packages/` 保存候选 ZIP，`checksums/` 保存每包的 SHA-256，`reports/` 保存构建报告。运行不修改安装目录、源文件或用户配置。相同产物可重复运行，已有同名文件内容不一致时停止。报告里的 `hostTested` 固定为 `false`，不把静态验证当作宿主验收。

验证需要可信的本仓工具和清单。程序按来源重新组装期望 ZIP，先对比完整字节，再按允许的相对路径解压到临时目录复核。包内 `checksums.sha256` 列出其他文件的摘要，包外校验值覆盖整个 ZIP。校验值不能代替作者签名或授权。

## 版本与兼容

`schemaVersion` 表示清单版本，`packageFormat` 表示包内记录格式，`profile` 选择本仓已有规则。[Illustrator 规则](profiles/illustrator.py)只接收指定 JSX、说明和示例。Photoshop 版本和风险另行检查，禁止混用打包规则。

工具仍可读取第一版清单。第二版将 `sourceCommit` 固定到每个组件和合集，顶层值供兼容旧清单使用。发布状态保持关闭。格式 1 复用原来的摘要规则，`PACKAGE.json` 中的 `builderVersion` 保留 1.0.0，以便重建旧包。运行中的工具版本见 `list`。格式 2 的 `builderVersion` 标记产物使用的规则。早期格式 2 条目沿用 1.1.0，插件和 Photoshop 专项条目保留 `buildRules` 1.2.0。仅升级工具不会改变旧版 ZIP。合集另列各成员的来源提交。

使用 1.2.0 规则时同时登记 `sourceVersion`、`riskLevel`、`sideEffects`、`sharedDependencies` 和 `conflicts`。这类候选只开放单项构建。`verification` 中的结构、模拟、宿主和人工验收分别留待记录，测试通过不会改写清单或授权发布。

## Photoshop 独立检查

[Photoshop 规则](profiles/photoshop.py)只开放 V25。`build large-format-single` 生成原始 JSX、练习、安全说明与预期结果。V25 会关闭输入文档且不回存。`check` 对 V33 的 `reviewInputs` 做来源、摘要及操作影响静态检查，核对[专项验收计划](templates/batch-expected.md)，不会执行或打包 V33。完整离线检查还需保留批量脚本及其文档和示例。

[打包测试](tests/test_photoshop.py)覆盖禁用状态、文件范围和说明完整性。[可选模拟](tests/test_side_effects.py)在已安装 Node.js 时对固定摘要的 JSX 片段提供内存对象，模拟尺寸、写入失败、关闭、筛选与重名处理。未安装时跳过，构建工具本身不依赖 Node.js。

模板中仅在解压后存在的链接，以行内代码展示完整 Markdown 链接语法。构建时去掉这一对反引号，按 LF 计算生成内容的 SHA-256，并在归档前检查链接目标。普通文件名和命令仍保留为行内代码。

## 本地验收与目录

在仓库根目录执行。仅在可信源码副本中运行。[验收模块](acceptance.py)只管理本地状态，不能安装或发布组件。

```sh
python -IB scripts/common/distribution/build.py preflight large-format-batch
python -IB scripts/common/distribution/build.py status large-format-batch
python -IB scripts/common/distribution/build.py audit large-format-batch
python -IB scripts/common/distribution/build.py audit --record
python -IB scripts/common/distribution/build.py catalog
```

- `preflight` 列出条件。V33 即使环境满足也继续禁止打包。
- `status` 和 `audit` 不带 ID 检查全仓。按锁定输入重建预期 ZIP、摘要和报告，逐字节核对三件产物。未构建、缺件、损坏及来源异常分别显示。全仓审计有缺项会返回非零。受限项独立显示，不能作为有效候选。源码检查请用 `check`，它无需预先生成 ZIP。
- 只有显式 `audit --record` 会追加已完成的结构检查记录，其他通过情况需有对应证据。受限组件仅在有专门审计规则时可登记。记录不会改动包内 `verification` 或构建报告。
- `record <ID> <阶段> <结果> --evidence <编号>` 用于人工登记已有证据。阶段可选 `simulation`、`host`、`manualReview`、`licenseReview`，结果为 `passed`、`failed` 或 `pending`。编号使用小写字母开头、2 至 48 位的小写字母、数字和连字符。证据正文另存，避免记录客户信息和本机路径。
- 记录追加到 `work/distribution/validations/`，按组件、版本、修订、来源提交、配方摘要及 ZIP 摘要精确匹配。没有 ZIP 的专项审计按来源和配方匹配。每阶段显示最近结论，原记录保留。修改记录会导致核对失败。它们是本地自述，不提供签名或发布授权。
- `catalog` 生成 `work/distribution/catalog/index.json` 和 `INDEX.md`。历史修订单列，不会替换当前项。再次生成前核对已有目录内容，有人工改动时停止。目录是快照，新增记录后重新生成。

[兼容基线](tests/baseline-c3.json)固定 1.2.0 时代的版本、来源、路径、文件数量及三件产物摘要。详见[回归测试](tests/test_baseline.py)和[验收测试](tests/test_acceptance.py)。

## 批量脚本专项审计

[静态检查](profiles/photoshop_batch.py)核对固定摘要以及检查输出、保存、关闭、批处理和异常清理的先后顺序。[专项测试](tests/test_batch.py)在具备 Node.js 时使用固定源码片段与内存对象，检查空目录、中止、保存失败、部分关闭、混合输入、清缓存和异常恢复。无 Node.js 时跳过相应模拟。真机使用前查阅[风险](templates/batch-safety.md)、[验收表](templates/batch-preflight.md)和[恢复说明](templates/batch-recovery.md)。此流程不会执行 Photoshop 或解除禁用。

## 新增单项的说明和验收

[画板信息检查 V03 v03-r2](recipes/artboard-audit/v03-r2.json) 使用[格式 3](RELEASE.md)，以构建规则 1.9.0 单独构建。与 r1 使用同一份 JSX，重新验收完整交付包。AI-16 自然缺倍率分支保持待测。仅供内部验收。正式授权、人工审核和对外发布均未完成。

历史修订[画板信息检查 V03 v03-r1](recipes/artboard-audit/v03-r1.json)、[历史版本 v02-r1](recipes/artboard-audit/v02-r1.json) 与[历史版本 v01-r1](recipes/artboard-audit/v01-r1.json) 使用包格式 2、构建规则 1.4.0，限单独构建。`guideSections` 指定锁定源码说明中需要保留的二级标题，构建时只提取这些使用章节，并将入口路径改为包内路径。标题缺失、重复或为空时停止。不要直接编辑旧配方或改写归档输入文件。

构建规则 1.4.0 与 1.9.0 的单项在 `test-plans/components/<id>.json` 登记专项步骤，保留原宿主类型和风险分级。用 `test-plan artboard-audit` 核对[本项计划](test-plans/components/artboard-audit.json)，用 `version-check artboard-audit` 核对历史产物。工具补丁不改变旧包的构建规则。

## 登记与升级

1. 登记稳定 ID、规则、来源提交及包格式。新项目先设为 `blocked`，用 `hold` 说明原因，不配置 `inputs`。保持 `publish: false`，本工具无发布和安装命令。
2. 明确 `runtime`、必需与可选依赖、`permissions`、`licenseFiles`。兼容字段 `dependencies` 与 `requiredDependencies` 保持一致。宿主和人工验收未完成时 `verification` 保持待验证。
3. 逐个审核 `inputs` 中的文件路径与 Git 原始字节的 SHA-256。只有指定提交中的文件可进入 Git 构建。源码压缩包使用相同的摘要核对，不会自动拉取依赖。
4. 候选条目填写 `preview`、版本、正整数 `revision`、`notice` 与 `changes`。内容或来源变化时复核该组件与引用它的合集，增修订号或升版本。已经存在的异内容同名包会阻止写入。
5. 在可信的完整源码副本中运行下方命令。[兼容性测试](tests/test_compatibility.py)使用升级前记录的候选包摘要。新增组件应增加对应的正反例，既有基准不得随意重算。

```sh
python -X utf8 -IB -m unittest discover -s scripts/common/distribution/tests
```

摘要不匹配时先核对源码提交、模板与换行。新格式的包用新版本或修订号保存，勿覆盖历史产物。
