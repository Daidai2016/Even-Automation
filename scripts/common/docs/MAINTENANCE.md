# 脚本维护清单

[首页](../../../README.md) · [脚本目录](CATALOG.md) · [开发与贡献](CONTRIBUTING.md) · [下载与版本](DOWNLOAD.md)

按本次任务选择一节。自用实验可在本地完成。只有准备独立分享时，才需要走候选登记、验收和发布审批。

## 日常开发

- 对照[脚本目录](CATALOG.md)和已有归档，保留稳定工具 ID，选用下一个空闲版本号。按[隔离开发说明](../distribution/DEVELOPMENT.md)在 `work/component-tests/<id>/` 放实验副本和合成样例。
- 源码按宿主放在 `scripts/<软件>/jsx/`，说明、示例与测试在同一软件目录下分别维护。保留旧文件、快捷方式和原有运行入口。
- 先核对脚本是否写文件、改动选区、保存或关闭文档。分别记录静态检查、模拟和真实宿主结果。允许试跑时只用副本，覆盖正常、异常、取消和恢复，核对原件与其他文档。
- Photoshop V33 暂缓试用和打包。维护时先看[风险说明](../distribution/templates/batch-safety.md)和[恢复说明](../distribution/templates/batch-recovery.md)，仅做静态审查。

## 下次修改画板信息检查时

[当前候选 V03 r2](DOWNLOAD.md)仅供内部验收。随包说明保留源码冻结时的状态。Windows 11、Illustrator 31.0.0 中文界面、150% 缩放下，24 项中 23 项通过、1 项待测，另有 10 组补充对照通过。最低支持版本和其他平台仍需验证。

- [ ] **AI-16 保留待测。** 画布倍率 10 已验证。仅在宿主自然缺少倍率且无法确认普通画布时，验证停止推算、清空列表及禁用报告。模拟结果不能代替这项实测。
- [ ] 复查错误后输入焦点、多个风险提示的末列可读性，以及“关闭报告”和“退出脚本”的区分。当前可手动返回输入框，横向滚动查看完整提示。
- [ ] 保持 `ARTBOARD-AUDIT/1` 六列制表符协议和原编号。复测[三画板样例](../../illustrator/examples/artboard-audit/README.md)时，重新检查、查看并手动复制脱敏报告。订单和容差另附，提示不得混入正文。

## 准备独立分享时

1. 从仓库根目录运行以下只读检查，按需替换组件 ID。先核对受影响的版本与合集，再按[分发工具说明](../distribution/README.md)登记新修订、独立构建和校验。保留历史配方和原包。

   ```sh
   python -IB scripts/common/distribution/build.py version-impact artboard-audit
   python -IB scripts/common/distribution/build.py version-check
   ```

2. 按[真机验收手册](../distribution/HOST_TESTING.md)核对同一修订的原包、宿主结果、隔离与恢复记录及人工审核。逐项确认[来源与用途授权](../distribution/RIGHTS.md)，包括脚本、说明、商用和转发范围。
3. 复核当前快照和[发布审批](../distribution/RELEASE.md)。待测项不能按通过处理。候选包、测试记录和审批材料只留本地，发布须另行决定。

## 更新公开下载页时

- 对照首页、下载页、[兼容性](COMPATIBILITY.md)和[英文简介](README_EN.md)，核实版本、依赖、文件影响和暂缓范围。使用合成样例，区分示意图与宿主截图。
- 检查公开源码 ZIP 和单项入口。新增或切换候选时，用分发工具逐个验证当前 ZIP，再按版本登记表中当前修订的 `artifacts` 更新[候选校验清单](SHA256SUMS.txt)。仅列同名 ZIP，排除历史修订、暂停项和源码压缩包。
- 正式授权、验收和发布完成后，再将相应入口指向可下载的正式版本。勿链接本地构建目录或未发布的附件。
