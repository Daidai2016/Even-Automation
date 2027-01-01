# 脚本下载与本地试用

[首页](../../../README.md) · [脚本目录](CATALOG.md) · [运行指南](INSTALL.md) · [构建与校验](../distribution/README.md)

维护者可查[开发隔离、历史复建和授权范围](../distribution/DEVELOPMENT.md)。

已有完整预演目录时，请用[独立交付校验器](../distribution/GOVERNANCE.md)核对五个文件。工具和清单摘要须另从可信来源取得。

如需在隔离环境核验候选，参阅[本地交付预演](../distribution/REHEARSAL.md)。`prepare` 生成带校验器与说明的本地副本。当前没有对外发布的分发包。

## Illustrator

只运行脚本时，从源码页面保存原始 JSX 即可。需要离线说明和练习样例时，可在完整仓库中构建候选 ZIP。三个脚本都保留原来的文件名及版本，尚未发布预构建 ZIP。

| 使用说明 | 查看源码 | 取得源码快照中的原文件 | 本地构建 ID |
| --- | --- | --- | --- |
| [画板信息检查 V01（有单位错误，仅供追溯）](../../illustrator/docs/artboard-audit.md) | [JSX](../../illustrator/jsx/artboard_audit_v01.jsx) | [V01 原文件](https://github.com/Daidai2016/Even-Automation/raw/8986c9843bc7cb5f778810aebbd0cc6c748543c2/scripts/illustrator/jsx/artboard_audit_v01.jsx) | `artboard-audit` |
| [画板批量重命名 V06](../../illustrator/docs/artboard-rename.md) | [JSX](../../illustrator/jsx/artboard_rename_v06.jsx) | [V06 原文件](https://github.com/Daidai2016/Even-Automation/raw/919da86955d22a1aa2fcbc3f269f31542a728930/scripts/illustrator/jsx/artboard_rename_v06.jsx) | `artboard-rename` |
| [选中西文字符 V03](../../illustrator/docs/western-text-format.md) | [JSX](../../illustrator/jsx/western_text_format_v03.jsx) | [V03 原文件](https://github.com/Daidai2016/Even-Automation/raw/919da86955d22a1aa2fcbc3f269f31542a728930/scripts/illustrator/jsx/western_text_format_v03.jsx) | `western-text-format` |

## 画板信息检查 V01 · v01-r1

旧候选未通过真机验收，mm、cm 读数存在数量级错误，请勿用于生产对单。[V02 开发源码](../../illustrator/jsx/artboard_audit_v02.jsx)待真机回归，尚未登记。以下命令仍对应 V01。

[冻结配方](../distribution/recipes/artboard-audit/v01-r1.json)锁定来源提交 `8986c98`。独立构建只生成本地预览，未获对外分发许可。请在本仓根目录使用 Python 3.10 或更新版本。

```sh
python -IB scripts/common/distribution/build.py build artboard-audit
python -IB scripts/common/distribution/build.py verify artboard-audit
python -IB scripts/common/distribution/build.py rebuild artboard-audit v01-r1 --save
```

比较 `work/distribution/packages/` 下的 ZIP 和 `work/distribution/rebuilds/artboard-audit/v01-r1/` 下的复建副本。该版本 ZIP 的 SHA-256 为 `cff6bb5dc7f0f0111264c1cb709ce431e18bdfffdbc8fc6cb90825d1e5e92e5d`。

先用副本完成三画板练习。脚本不自动改名或保存，报告须手动复制。 [专项验收步骤](../distribution/test-plans/components/artboard-audit.json)供历史核对。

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

所有候选包均待真机复测与[来源授权核对](THIRD_PARTY.md)，请勿对外转发。
