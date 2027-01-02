# 如何运行一个 JSX

[首页](../../../README.md) · [选择脚本](CATALOG.md) · [来源与许可](THIRD_PARTY.md)

首次使用可先读[快速上手](QUICKSTART.md)和[授权范围](../../../LICENSE)。

**Photoshop**　V25 请先看[单文件说明](../../photoshop/docs/large-format-single.md)，只打开已保存的试验副本。V33 暂缓试用，可查[风险](../distribution/templates/batch-safety.md)与[恢复说明](../distribution/templates/batch-recovery.md)。

## 运行前

1. 在目录选中工具，先读说明里的文件影响与适用环境。下载原始 `.jsx` 文件，或从源码压缩包取出该文件。确认扩展名没有变成 `.txt` 或 `.html`。
2. 核对脚本名称、版本和目标应用。保留原始文件编码，先查看源码及其读写操作。
3. 复制测试素材到独立目录。Illustrator 用可编辑副本。Photoshop 单文件版先保存输入副本，成功后会关闭它。**批量版会尝试保存并关闭所有已打开文档，应先自行处理并关闭其他工作。**

## 从应用内运行一次

| 应用 | 准备 | 常用入口 |
| --- | --- | --- |
| Illustrator | 打开测试文档，按需定位画板或文本框 | 文件 → 脚本 → 其他脚本，选择 JSX |
| Photoshop 单文件 | 打开一份已保存的 JPG 或 TIFF 副本 | 文件 → 脚本 → 浏览，选择 V25 |
| Photoshop 批量 V33 | 暂缓试用 | 仅查阅[风险](../distribution/templates/batch-safety.md)与[恢复说明](../distribution/templates/batch-recovery.md) |

菜单译名可能随版本或语言变化。以上方式只选择本次运行的文件，无需写入应用安装目录。若宿主限制脚本运行，先核对管理员策略和版本，保留原有安全设置。

## 核对结果

- Illustrator 对照指定范围与未选范围。画板信息检查只读，无需另存。涉及修改的脚本先检查副本的实际变化，再决定是否另存。
- Photoshop 对照像素、PPI、物理尺寸、颜色模式、ICC、透明和报告。重新打开输出图检查。若中途取消或出错，先核对已经生成的文件和打开的文档。
- 遇到错误，记录应用版本、系统、文件格式、脚本版本和最后成功的步骤。用最小样例复现，反馈时去掉客户名称和本机路径。

## 本地预演与维护

本地维护者可先按[隔离试用步骤](../distribution/GOVERNANCE.md)在新目录还原已核对的文件。`trial` 不会安装、启动宿主或运行组件。

试用本地预演包前，请在空目录按[收件端校验步骤](../distribution/REHEARSAL.md)核实独立取得的摘要和包内结构。核对版本、修订号及撤回状态后再解压，保留旧版与原始文件。

从[下载页](DOWNLOAD.md)构建 V25 后先查阅包内 `SAFETY.md`，只打开已保存的试验副本。V33 不提供候选包，参阅[风险](../distribution/templates/batch-safety.md)、[专项验收计划](../distribution/templates/batch-expected.md)和[恢复说明](../distribution/templates/batch-recovery.md)。
