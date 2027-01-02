# 脚本下载与本地试用

[首页](../../../README.md) · [快速上手](QUICKSTART.md) · [图解示例](PREVIEWS.md) · [兼容性](COMPATIBILITY.md) · [常见问题](FAQ.md)

**[下载全部源码 ZIP](https://github.com/Daidai2016/Even-Automation/archive/refs/heads/main.zip)**　[查看脚本目录](CATALOG.md) · [详细运行说明](INSTALL.md) · [使用与授权](../../../LICENSE)

此链接下载 GitHub 上 `main` 分支的源码，内容会随提交更新。需要复现特定版本时请记录提交号。当前没有已发布的独立 ZIP。下方的示意图和练习可直接阅读。

## 获取单个 JSX

点击「原文件」取得固定提交的源码。浏览器若直接显示代码，请另存为原文件名，检查扩展名仍为 `.jsx`。也可以从全仓 ZIP 的 `scripts/illustrator/jsx/` 或 `scripts/photoshop/jsx/` 取出同名文件。先看文件影响，获准试用时只用副本。

### Illustrator

| 脚本说明 | 固定版本 | 文件影响 |
| --- | --- | --- |
| [画板信息检查 V03](../../illustrator/docs/artboard-audit.md) | [原文件 `artboard_audit_v03.jsx`](https://github.com/Daidai2016/Even-Automation/raw/b66f05b1dc24cb453ef8533939780657162b19df/scripts/illustrator/jsx/artboard_audit_v03.jsx) | 只读，r2 仅内部验收，仍有一项待测 |
| [画板批量重命名 V06](../../illustrator/docs/artboard-rename.md) | [原文件 `artboard_rename_v06.jsx`](https://github.com/Daidai2016/Even-Automation/raw/919da86955d22a1aa2fcbc3f269f31542a728930/scripts/illustrator/jsx/artboard_rename_v06.jsx) | 修改画板名称，不自动保存 |
| [选中西文字符 V03](../../illustrator/docs/western-text-format.md) | [原文件 `western_text_format_v03.jsx`](https://github.com/Daidai2016/Even-Automation/raw/919da86955d22a1aa2fcbc3f269f31542a728930/scripts/illustrator/jsx/western_text_format_v03.jsx) | 改变选区，可选修改字符属性 |

## Photoshop

**先保存工作并关闭无关文档。** 两个脚本都会把 PPI 除以 10，像素数不变。V25 成功后关闭输入文档且不回存修改。V33 会尝试保存并关闭所有打开的文档，异常时可能无保存关闭。**请勿运行 V33。**

| 脚本说明 | 固定版本 | 文件影响 |
| --- | --- | --- |
| [单文件大画面输出 V25](../../photoshop/docs/large-format-single.md) | [原文件 `large_format_single_file_process_v25.jsx`](https://github.com/Daidai2016/Even-Automation/raw/8d6b4734bcc7b27b66c95be40f5ff2ca17faa75f/scripts/photoshop/jsx/large_format_single_file_process_v25.jsx) | 写图和报告，可能覆盖同名输出，成功后关闭输入 |
| [批量大画面输出 V33](../../photoshop/docs/large-format-batch.md) | [仅查看风险](../distribution/templates/batch-safety.md) | 仅静态审查，暂缓试用和打包 |

V25 请先读[单文件安全说明](../../photoshop/docs/large-format-single.md)。V33 仅保留静态说明，参阅[异常恢复](../distribution/templates/batch-recovery.md)。运行 JSX 不需要 Python。

## 本地构建和版本校验

[候选 ZIP 校验值](SHA256SUMS.txt)只适用于按[登记版本](../distribution/registry/versions.json)构建的同名文件，不适用于 GitHub 源码 ZIP 或单个源码文件。构建成功不代表获得发布许可。

<details>
<summary>展开维护者说明、构建命令与历史版本</summary>

当前候选可用完整、未经改动的源码构建。复建历史版本时，当前源码 ZIP 可能缺少旧文件，请用包含锁定提交的完整 Git 克隆。参阅[构建与校验](../distribution/README.md)。

日常开发先看[维护清单](MAINTENANCE.md)。需要准备分发时，再查[开发隔离、历史复建和授权范围](../distribution/DEVELOPMENT.md)。

已有完整预演目录时，请用[独立交付校验器](../distribution/GOVERNANCE.md)核对五个文件。工具和清单摘要须另从可信来源取得。

如需在隔离环境核验候选，参阅[本地交付预演](../distribution/REHEARSAL.md)。`prepare` 生成带校验器与说明的本地副本。当前没有对外发布的分发包。

## 画板信息检查 V03 · v03-r2

[当前候选 v03-r2](../distribution/recipes/artboard-audit/v03-r2.json)锁定源码提交 `b66f05b`，使用格式 3 和独立的[限制性条款与审批流程](../distribution/RELEASE.md)。与 r1 使用同一份 JSX。24 项真机回归中 23 项通过，AI-16 已核对倍率 10，自然缺倍率分支待测，宿主验收仍未完成。见[验证范围](MAINTENANCE.md)。仅供内部验收。正式授权、人工审核和对外发布均未完成。 [历史候选 v03-r1](../distribution/recipes/artboard-audit/v03-r1.json)仍可按原规则复建。源文件中的开发状态描述其冻结时间，当前候选以版本表和本页摘要为准。

[v02-r1](../distribution/recipes/artboard-audit/v02-r1.json) 的 AI-16 缺倍率分支仍待测，各版证据独立。[v01-r1](../distribution/recipes/artboard-audit/v01-r1.json) 未通过真机验收，毫米和厘米读数存在数量级错误，禁止用于生产对单。

从仓库根目录使用 Python 3.10 或更新版本。`build` 和 `verify` 使用当前候选，`version-check` 比对全部登记版本。`rebuild` 按版本分别还原，保留独立的 ZIP、校验文件和报告。

```sh
python -IB scripts/common/distribution/build.py build artboard-audit
python -IB scripts/common/distribution/build.py verify artboard-audit
python -IB scripts/common/distribution/build.py version-check artboard-audit
python -IB scripts/common/distribution/build.py rebuild artboard-audit v01-r1 --save
python -IB scripts/common/distribution/build.py rebuild artboard-audit v02-r1 --save
python -IB scripts/common/distribution/build.py rebuild artboard-audit v03-r1 --save
python -IB scripts/common/distribution/build.py rebuild artboard-audit v03-r2 --save
```

对照 `work/distribution/packages/` 和 `work/distribution/rebuilds/artboard-audit/<版本>/` 中的文件。ZIP 的 SHA-256 应与下表一致。

| 版本 | SHA-256 |
| --- | --- |
| v03-r2 | `b939c7921910962a61e11834218ec420e8849fa3f9ad312e3ad85b41b48d1b78` |
| v03-r1 | `81642742d71af2f958a78b764987b1e4eeb61261b91ae68db962e3e2f6455fd1` |
| v02-r1 | `4778e758a13e2e5839e78fe360089bd41e937fe14ccde493dce5a134d7eb7399` |
| v01-r1 | `cff6bb5dc7f0f0111264c1cb709ce431e18bdfffdbc8fc6cb90825d1e5e92e5d` |

请按[回归手册](../distribution/HOST_TESTING.md)核对任务身份与隔离范围。不要沿用旧验收结论或授权依据。

## 构建单项

构建工具 1.6.1 可复建四个单项候选与原有合集，保留原始版本、修订号和校验值。每项的来源提交和运行条件见[组件清单](../distribution/packages.json)。

在仓库根目录使用 Python 3.10 或更高版本。将最后的 ID 换成另一项可构建并验证另一份候选包。

```sh
python -IB scripts/common/distribution/build.py build artboard-rename
python -IB scripts/common/distribution/verify.py artboard-rename
```

在 `work/distribution/packages/` 中找到对应 ZIP。解压后先读 `README.md`，照 `EXAMPLE.md` 建一个可丢弃的副本，在 Illustrator 内选择对应 JSX 运行。使用 `build.py bundle illustrator` 可以生成两个试点的本地合集。

## Photoshop

**运行前先处理所有未保存的工作。** [单文件输出 V25](../../photoshop/docs/large-format-single.md)成功后关闭输入文档且不回存，[批量输出 V33](../../photoshop/docs/large-format-batch.md)会尝试保存并关闭所有已打开的文档。V33 还会清理缓存，异常时可能无保存关闭文档。V33 可运行 `python -IB scripts/common/distribution/build.py audit large-format-batch` 进行静态检查，不能打包。参阅[验收表](../distribution/templates/batch-preflight.md)与[异常恢复](../distribution/templates/batch-recovery.md)。

使用 `python -IB scripts/common/distribution/build.py catalog` 刷新本地目录。[验收记录](../distribution/README.md)与来源及配方绑定，模拟结果无法替代真机测试。

V25 可在仓库根目录构建本地候选。脚本保留原版，使用独立测试副本。

```sh
python -IB scripts/common/distribution/build.py build large-format-single
python -IB scripts/common/distribution/verify.py large-format-single
```

在 `work/distribution/packages/` 解压对应 ZIP，先读 `SAFETY.md`，再参照 `EXAMPLE.md` 和 `EXPECTED_RESULTS.md` 检查尺寸、颜色、输出及关闭行为。

各候选包的真机覆盖范围不同，仍须逐项完成验收与[来源授权核对](THIRD_PARTY.md)，请勿对外转发。

</details>
