# Even-Automation

用于 Illustrator 排版和 Photoshop 大画面输出的五个单文件 JSX 脚本。先看文件影响和验证范围，再选择可试用的脚本。当前提供源码和本地候选，尚未发布预构建 ZIP。

**[下载与本地试用](scripts/common/docs/DOWNLOAD.md) · [脚本目录](scripts/common/docs/CATALOG.md) · [如何运行 JSX](scripts/common/docs/INSTALL.md) · [更新记录](scripts/common/docs/CHANGELOG.md)**

## Illustrator · 排版

| 任务 | 使用说明 | 可以先试什么 |
| --- | --- | --- |
| 只读检查画板名称、尺寸与制作比例 | [画板信息检查（V03 r2 本地候选）](scripts/illustrator/docs/artboard-audit.md) | [练习三画板对单](scripts/illustrator/examples/artboard-audit/README.md) |
| 按序号、文档名与尺寸命名画板 | [画板批量重命名 V06](scripts/illustrator/docs/artboard-rename.md) | [只改第 1、3 块画板](scripts/illustrator/examples/artboard-rename/README.md) |
| 在中英混排中找出英文和数字 | [选中西文字符 V03](scripts/illustrator/docs/western-text-format.md) | [检查字号调整范围](scripts/illustrator/examples/western-text-format/README.md) |

## Photoshop · 大画面输出

**先保存并关闭无关文档。** 单文件版成功后会关闭输入文档且不回存修改。批量版会尝试保存并关闭所有已打开的文档。两者都将 PPI 除以 10，像素尺寸不变。请先确认制作比例。

| 任务 | 使用说明 | 试用范围 |
| --- | --- | --- |
| 输出当前 JPG 或 TIFF，生成报告 | [单文件输出 V25](scripts/photoshop/docs/large-format-single.md) | [核对物理尺寸与文件名](scripts/photoshop/examples/large-format-single/README.md) |
| 批量处理同一文件夹的 JPG 和 TIFF | [批量输出 V33](scripts/photoshop/docs/large-format-batch.md) | 仅静态审查，暂缓试用和打包。见[风险说明](scripts/common/distribution/templates/batch-safety.md) |

## 开发与维护

- **日常开发**　按[新增或升级工具](scripts/common/docs/CONTRIBUTING.md)保留旧版，用副本验证新版本。自用实验无需登记分发候选。
- **准备分享**　按[维护清单](scripts/common/docs/MAINTENANCE.md)核对版本、文件影响、验收与授权。画板检查 V03 的[当前候选状态](scripts/common/docs/DOWNLOAD.md)与随包开发记录分开维护。

## 使用范围

五个脚本各自独立，运行需要对应的 Adobe 应用。无需下载整个仓库或安装额外的工作站工具。本文档列出源码行为和可复现的检查步骤，跨设备兼容性仍需实测。

[来源与许可](scripts/common/docs/THIRD_PARTY.md) · [分发工具](scripts/common/distribution/README.md) · [Adobe 自动化指南](scripts/common/docs/ADOBE_AUTOMATION_GUIDE.md)
