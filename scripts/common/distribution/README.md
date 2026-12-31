# 本地候选包构建工具 · 1.2.0

[下载与试用](../docs/DOWNLOAD.md) · [组件清单](packages.json) · [测试](tests/test_build.py)

在本仓根目录运行。推荐 Python 3.10 或更高版本，只用标准库。Git 克隆还需要本地 Git 和锁定提交的完整对象。解压的源码目录可不安装 Git，但必须包含与清单摘要一致的全部输入。构建、检查和验证均可离线运行。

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

工具仍可读取第一版清单。第二版将 `sourceCommit` 固定到每个组件和合集，顶层值供兼容旧清单使用。发布状态保持关闭。格式 1 复用原来的摘要规则，`PACKAGE.json` 中的 `builderVersion` 保留 1.0.0，以便重建旧包。运行中的工具版本见 `list`。格式 2 的 `builderVersion` 标记产物使用的规则。早期格式 2 条目沿用 1.1.0，新条目明确填写 `buildRules` 为 1.2.0。仅升级工具不会改变旧版 ZIP。合集另列各成员的来源提交。

使用 1.2.0 规则时同时登记 `sourceVersion`、`riskLevel`、`sideEffects`、`sharedDependencies` 和 `conflicts`。这类候选只开放单项构建。`verification` 中的结构、模拟、宿主和人工验收分别留待记录，测试通过不会改写清单或授权发布。

## Photoshop 独立检查

[Photoshop 规则](profiles/photoshop.py)只开放 V25。`build large-format-single` 生成原始 JSX、练习、安全说明与预期结果。V25 会关闭输入文档且不回存。`check` 对 V33 的 `reviewInputs` 做来源、摘要及操作影响静态检查，核对[专项验收计划](templates/batch-expected.md)，不会执行或打包 V33。完整离线检查还需保留批量脚本及其文档和示例。

[打包测试](tests/test_photoshop.py)覆盖禁用状态、文件范围和说明完整性。[可选模拟](tests/test_side_effects.py)在已安装 Node.js 时对固定摘要的 JSX 片段提供内存对象，模拟尺寸、写入失败、关闭、筛选与重名处理。未安装时跳过，构建工具本身不依赖 Node.js。

模板中仅在解压后存在的链接，以行内代码展示完整 Markdown 链接语法。构建时去掉这一对反引号，按 LF 计算生成内容的 SHA-256，并在归档前检查链接目标。普通文件名和命令仍保留为行内代码。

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
