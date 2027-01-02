# Adobe 脚本图解示例

[首页](../../../README.md) · [快速上手](QUICKSTART.md) · [下载与版本](DOWNLOAD.md) · [使用与授权](../../../LICENSE)

以下图解根据合成练习绘制，用来说明输入、对照方法和预期结果。没有使用客户素材。图解不能证明工具已通过实测，详情见[兼容性和验证范围](COMPATIBILITY.md)。

## 01　画板信息检查 V03

订单要求 800 × 2000 mm。按已确认的 1:10 比例检查第 2、3 块画板，预期仅第 3 块高度超出 ±2 mm 容差。

![找出少了 100 mm 的展板，核对画板尺寸示意图](assets/previews/artboard-audit.png)

[操作与限制](../../illustrator/docs/artboard-audit.md) · [练习数据和预期结果](../../illustrator/examples/artboard-audit/README.md)

## 02　画板批量重命名 V06

三块 80 × 200 mm 画板，比例 1:10。输入 1,3，检查第 2 块仍叫「留用」，第 3 块序号为 03。先预览再取消。

![只改第 1、3 块画板，按编号批量改名示意图](assets/previews/artboard-rename.png)

[操作与限制](../../illustrator/docs/artboard-rename.md) · [练习数据和预期结果](../../illustrator/examples/artboard-rename/README.md)

## 03　选中西文字符 V03

只选第一个文本框。将命中字符从 10 pt 调到 12 pt，核对连字符、中文、全角年份和另一个文本框都没有变化。

![只放大选中框里的英文和数字，调整混排文字示意图](assets/previews/western-text-format.png)

[操作与限制](../../illustrator/docs/western-text-format.md) · [练习数据和预期结果](../../illustrator/examples/western-text-format/README.md)

## 04　单文件大画面输出 V25

对 3000 × 6000 像素的 JPG 副本按 1:10 输出。重新打开结果，对照物理尺寸、颜色、报告与源文件。成功后输入文档会关闭。

![像素不变，物理尺寸放大十倍，核对单图输出示意图](assets/previews/large-format-single.png)

[操作与限制](../../photoshop/docs/large-format-single.md) · [练习数据和预期结果](../../photoshop/examples/large-format-single/README.md)

## 05　批量大画面输出 V33

这里只说明文件筛选规则。脚本会尝试保存并关闭所有打开的文档，异常时可能无保存关闭。请勿运行或打包。

![批量输出会处理哪些文件，了解批处理范围示意图](assets/previews/large-format-batch.png)

[操作与限制](../../photoshop/docs/large-format-batch.md) · [练习数据和预期结果](../../photoshop/examples/large-format-batch/README.md)
