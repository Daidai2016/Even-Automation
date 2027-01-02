# 来源与许可记录

[首页](../../../README.md) · [脚本目录](CATALOG.md)

另见[组件来源清单](../distribution/provenance/components.json)、[依赖记录](../distribution/provenance/dependencies.json)与[必须保留的声明](../distribution/provenance/notices.json)。`license-check` 检查登记缺项，实际许可范围仍须人工核实。

[授权验收记录](../distribution/REHEARSAL.md)需分别核对原始来源、许可范围和再分发权。证据仅留在本地，不能随候选包流转。校验通过不授予再分发权。

本仓尚未指定统一许可证。下表记录当前五个脚本中可以核对的署名与依赖。未标注许可的文件，转载、修改后分发或打包前请先核实授权。

| 脚本 | 源码可见信息 | 外部运行条件 |
| --- | --- | --- |
| [画板信息检查](../../illustrator/docs/artboard-audit.md)、[V03 候选](../../illustrator/jsx/artboard_audit_v03.jsx)、[V02 旧版](../../illustrator/jsx/artboard_audit_v02.jsx)、[V01 旧版](../../illustrator/jsx/artboard_audit_v01.jsx) | 本仓原创脚本与合成练习，署名 Even，AI 辅助，正式授权待核 | Illustrator 与 ScriptUI，素材不随包提供，商用与再分发待核 |
| [画板批量重命名 V06](../../illustrator/docs/artboard-rename.md) | 文件头署名 Even Wu | Illustrator |
| [选中西文字符 V03](../../illustrator/docs/western-text-format.md) | 未见独立许可声明 | Illustrator，调整字体时需相应字体可用 |
| [大画面单文件输出 V25](../../photoshop/docs/large-format-single.md) | 文件头署名 Huaping Woo | Photoshop |
| [大画面批量输出 V33](../../photoshop/docs/large-format-batch.md) | 文件头记录版本和兼容范围，未见独立许可声明 | Photoshop |

V25 本地候选保留原始 JSX 及署名，暂未核准对外转发。批量 V33 只核对来源和脚本行为，不装入候选包。

四份 JSX 中未发现通过 `#include` 或 `evalFile` 加载的配套脚本。Adobe 应用、字体、配置文件、输入图像及客户工程不随示例提供。示例采用人为设定的文字与尺寸，可自行建立测试文档。

新增外部代码时记录来源项目、作者、版本、修改范围、许可原文和声明位置。外部素材的展示范围也应单独核对。
