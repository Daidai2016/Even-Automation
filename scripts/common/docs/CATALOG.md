# 脚本目录

[快速上手](QUICKSTART.md) · [图解示例](PREVIEWS.md) · [兼容性](COMPATIBILITY.md) · [使用与授权](../../../LICENSE)

[首页](../../../README.md) · [下载与本地试用](DOWNLOAD.md) · [运行方法](INSTALL.md) · [更新记录](CHANGELOG.md) · [使用条件](THIRD_PARTY.md)

[画板信息检查](../../illustrator/docs/artboard-audit.md) 已登记[当前候选 v03-r2](../distribution/recipes/artboard-audit/v03-r2.json)。24 项中 23 项通过，AI-16 自然缺倍率分支待测。详见[维护清单](MAINTENANCE.md)。[历史候选 v03-r1](../distribution/recipes/artboard-audit/v03-r1.json)保留旧版交付和记录。[历史候选 v02-r1](../distribution/recipes/artboard-audit/v02-r1.json) 仍有 AI-16 缺倍率分支待测。[旧候选 v01-r1](../distribution/recipes/artboard-audit/v01-r1.json) 未通过真机验收。四个修订均未加入合集或对外发布。

查看[专项验收与风险分级](../distribution/ACCEPTANCE.md)可了解每类组件需要验证的范围。合集按成员最高风险处理。

用[送审条件与历史检查](../distribution/REHEARSAL.md)区分当前候选、已替代修订和暂缓项。可构建仅表示能在本地组装，实际效果及再分发许可仍需分别核实。

**先了解文件影响。** 两个 Photoshop 脚本都改变输出的物理尺寸。单文件版会关闭输入文档，批量版会尝试保存并关闭所有已打开的文档。请先确认当前工作已经妥善保存。

| 工具 ID 与说明 | 目标环境 | 单文件源码 | 写入范围 |
| --- | --- | --- | --- |
| [artboard-audit](../../illustrator/docs/artboard-audit.md) | Illustrator，最低版本待验证 | [V03 JSX](../../illustrator/jsx/artboard_audit_v03.jsx) | 只读画板数据，报告手动复制 |
| [artboard-rename](../../illustrator/docs/artboard-rename.md) | Illustrator 2024 及以上，脚本检查主版本 | [V06 JSX](../../illustrator/jsx/artboard_rename_v06.jsx) | 当前文档的画板名称，不自动保存 |
| [western-text-format](../../illustrator/docs/western-text-format.md) | Illustrator，未标最低版本 | [V03 JSX](../../illustrator/jsx/western_text_format_v03.jsx) | 选区，可选修改字符属性 |
| [large-format-single](../../photoshop/docs/large-format-single.md) | Photoshop，未标最低版本 | [V25 JSX](../../photoshop/jsx/large_format_single_file_process_v25.jsx) | 源文件旁输出图像与报告，同名需确认覆盖 |
| [large-format-batch](../../photoshop/docs/large-format-batch.md) | 脚本注明 Photoshop 2022–2026、Beta，Windows / macOS | [V33 JSX](../../photoshop/jsx/large_format_batch_output_v33.jsx) | 指定位置下生成图像与报告，重名递增编号 |

以上五项均为单文件源码。画板检查 V03 r2 已完成部分真机回归，其余脚本仍需独立真机复测。表内环境信息来自脚本头或检查逻辑。需要固定版本时同时记录源文件名与取得源码的提交。

[本地候选](DOWNLOAD.md)提供三个 Illustrator 脚本和 Photoshop V25。V33 支持静态检查与隔离模拟，未开放打包。参阅[验收表](../distribution/templates/batch-preflight.md)。

## 怎么选

- V03 使用说明中的开发状态记录于登记前。AI-16 缺倍率分支保留待测。V01 有单位换算问题，请勿用于生产对单。需要改名时再单独评估 V06。
- 只改画板面板里的名字，选重命名 V06。只改混排文字，选西文字符 V03。
- 先核一张图的尺寸和报告，选 V25。批量版 V33 暂缓试用，可阅读[样例与预期结果](../../photoshop/examples/large-format-batch/README.md)。
- 如果需要增加像素、修复清晰度或交付可编辑的分层 TIFF，两个大画面输出脚本都不适合直接完成该任务。
