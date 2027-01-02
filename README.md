# Even-Automation

![Adobe 自动化，画板、排版与大画面输出](scripts/common/docs/assets/cover.png)

3 个 Illustrator 排版脚本和 2 个 Photoshop 输出脚本。每项都是独立的 JSX 文件，使用前请核对版本和文件影响。

**[按项下载 JSX](scripts/common/docs/DOWNLOAD.md)** · [快速上手](scripts/common/docs/QUICKSTART.md) · [图解示例](scripts/common/docs/PREVIEWS.md) · [下载全部源码 ZIP](https://github.com/Daidai2016/Even-Automation/archive/refs/heads/main.zip) · [English](scripts/common/docs/README_EN.md)

当前提供源码，尚未发布独立成品包。请先核对[使用与授权范围](LICENSE)和[兼容性](scripts/common/docs/COMPATIBILITY.md)。

## Illustrator

| 脚本与用法 | 文件影响 | 示意图与练习 |
| --- | --- | --- |
| [画板信息检查 V03](scripts/illustrator/docs/artboard-audit.md) | 只读，r2 仅内部验收，仍有一项待测 | [图解](scripts/common/docs/assets/previews/artboard-audit.png) · [练习](scripts/illustrator/examples/artboard-audit/README.md) |
| [画板批量重命名 V06](scripts/illustrator/docs/artboard-rename.md) | 修改画板名称，不自动保存 | [图解](scripts/common/docs/assets/previews/artboard-rename.png) · [练习](scripts/illustrator/examples/artboard-rename/README.md) |
| [选中西文字符 V03](scripts/illustrator/docs/western-text-format.md) | 改变选区，可选修改字符属性 | [图解](scripts/common/docs/assets/previews/western-text-format.png) · [练习](scripts/illustrator/examples/western-text-format/README.md) |

## Photoshop

**先保存工作并关闭无关文档。** 两个脚本都会把 PPI 除以 10，像素数不变。V25 成功后关闭输入文档且不回存修改。V33 会尝试保存并关闭所有打开的文档，异常时可能无保存关闭。**请勿运行 V33。**

| 脚本与用法 | 文件影响 | 示意图与练习 |
| --- | --- | --- |
| [单文件大画面输出 V25](scripts/photoshop/docs/large-format-single.md) | 写图和报告，可能覆盖同名输出，成功后关闭输入 | [图解](scripts/common/docs/assets/previews/large-format-single.png) · [练习](scripts/photoshop/examples/large-format-single/README.md) |
| [批量大画面输出 V33](scripts/photoshop/docs/large-format-batch.md) | 仅静态审查，暂缓试用和打包 | [图解](scripts/common/docs/assets/previews/large-format-batch.png) · [练习](scripts/photoshop/examples/large-format-batch/README.md) |

第一次看可以从[画板重命名练习](scripts/illustrator/examples/artboard-rename/README.md)开始，先比较预期名称与原名，再决定是否试用。

[脚本目录](scripts/common/docs/CATALOG.md) · [运行 JSX](scripts/common/docs/INSTALL.md) · [常见问题](scripts/common/docs/FAQ.md) · [更新记录](scripts/common/docs/CHANGELOG.md)

<details>
<summary>开发、维护与来源记录</summary>

## 开发与维护

- **日常开发**　按[新增或升级工具](scripts/common/docs/CONTRIBUTING.md)保留旧版，用副本验证新版本。自用实验无需登记分发候选。
- **准备分享**　按[维护清单](scripts/common/docs/MAINTENANCE.md)核对版本、文件影响、验收与授权。画板检查 V03 的[当前候选状态](scripts/common/docs/DOWNLOAD.md)与随包开发记录分开维护。

## 使用范围

五个脚本各自独立，运行需要对应的 Adobe 应用。无需下载整个仓库或安装额外的工作站工具。本文档列出源码行为和可复现的检查步骤，跨设备兼容性仍需实测。

[来源与许可](scripts/common/docs/THIRD_PARTY.md) · [分发工具](scripts/common/distribution/README.md) · [Adobe 自动化指南](scripts/common/docs/ADOBE_AUTOMATION_GUIDE.md)

</details>
