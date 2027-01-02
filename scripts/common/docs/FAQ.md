# 常见问题

[首页](../../../README.md) · [获取源码](DOWNLOAD.md) · [图解示例](PREVIEWS.md) · [详细说明](INSTALL.md)

## 下载后成了网页或 TXT 怎么办？

从[下载页](DOWNLOAD.md)选择原文件，或从仓库 ZIP 取出同名 JSX。在文件管理器显示扩展名。若内容是 HTML，重新获取原文件，改后缀无法恢复脚本。

## 软件菜单里没有脚本名称怎么办？

本仓按次选择文件，不自动安装菜单。Illustrator 使用「文件 → 脚本 → 其他脚本」，Photoshop 使用「文件 → 脚本 → 浏览」。检查对应软件和版本，保留原有安全设置。

## 改名后画板为什么没变大？

V06 只把折算后的尺寸写入名称。实际画板大小保持不变。先对照[改名练习](../../illustrator/examples/artboard-rename/README.md)，不确定制作比例时取消。

## V25 处理后文档关闭或只有一部分输出怎么办？

成功时脚本会关闭输入且不回存。先查看原文件旁的制作文件夹，分别检查图像和报告。异常时记录现有文件和打开的文档，避免直接重试覆盖。详见[单文件说明](../../photoshop/docs/large-format-single.md)。V33 暂缓试用，发生异常可查[恢复说明](../distribution/templates/batch-recovery.md)。

## 源码 ZIP 为什么对不上校验值？

[SHA256SUMS.txt](SHA256SUMS.txt)列出本地构建的当前候选 ZIP。GitHub 自动生成的源码 ZIP、单独下载的文件和历史候选不适用。请核对完整文件名与版本，在候选目录用 PowerShell 查询实际摘要。

```powershell
Get-FileHash -Algorithm SHA256 -Path .\*.zip | Format-Table -AutoSize
```

同名文件摘要不一致时停止使用，核对[版本记录](../distribution/registry/versions.json)和来源。校验值不能替代授权或真实环境验收。

## 可以商用或转发吗？

请先看[使用与授权范围](../../../LICENSE)，按文件和用途逐项确认。尚未发布独立安装包。

## 去哪里反馈？

通过 [GitHub Issues](https://github.com/Daidai2016/Even-Automation/issues) 提交版本、系统、复现步骤和预期结果。请使用合成样例，隐去客户名称、路径、账号及其他敏感信息。

可以复制[问题反馈模板](feedback/bug_report.md)或[功能建议模板](feedback/feature_request.md)，填好后粘贴到新建的 Issue 中。
