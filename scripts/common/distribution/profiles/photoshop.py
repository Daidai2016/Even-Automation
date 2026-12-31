"""V25 preview only. V33 has an audit path and no archive path."""
from pathlib import PurePosixPath
import re
from . import photoshop_batch

SINGLE = "large-format-single"
BATCH = "large-format-batch"
SCRIPTS = {SINGLE: "large_format_single_file_process_v25.jsx",
           BATCH: "large_format_batch_output_v33.jsx"}
GUIDES = {"photoshop-safety.md": "SAFETY.md", "single-expected.md": "EXPECTED_RESULTS.md"}
EFFECTS = {SINGLE: ["调整当前文档分辨率", "写入或覆盖图像与报告", "成功后关闭输入且不回存"],
           BATCH: ["保存并关闭已打开文档", "清理缓存", "批量写入图像与报告", "异常时可能无保存关闭文档"]}


def inventory(item, key, require):
    entry = "scripts/photoshop/jsx/" + SCRIPTS[key]
    doc = f"scripts/photoshop/docs/{key}.md"
    example = f"scripts/photoshop/examples/{key}/README.md"
    require(item["id"] == key and item["entry"] == entry and item["documentation"] == doc
            and item["example"] == example and item["profile"] == "photoshop"
            and item.get("buildRules") == "1.2.0" and not item["licenseFiles"]
            and item["version"] == ("25" if key == SINGLE else "33")
            and item["riskLevel"] == ("high" if key == SINGLE else "critical")
            and item["sideEffects"] == EFFECTS[key], "Photoshop 版本、文件或操作风险不符")
    return {entry, doc, example}


def validate(item, require):
    require(item["id"] == SINGLE and "reviewInputs" not in item, "仅支持 V25 单文件候选")
    require(set(item["inputs"]) == inventory(item, SINGLE, require)
            and isinstance(item["templates"], dict) and set(item["templates"]) == set(GUIDES),
            "Photoshop 文件或安全说明不完整")


def check_script(raw, key, require):
    text = raw.decode("utf-8-sig")
    header = "#target photoshop" if key == SINGLE else "//@target photoshop"
    require(text.splitlines()[0] == header and not re.search(r"#include|evalFile\s*\(", text)
            and "ResampleMethod.NONE" in text and "SaveOptions.DONOTSAVECHANGES" in text,
            "Photoshop 宿主、依赖或输出流程需复核")
    if key == SINGLE:
        require("var outputPPI = sourcePPI / 10;" in text and "activeDoc.saveAs(" in text
                and "activeDoc.close(SaveOptions.DONOTSAVECHANGES)" in text
                and "app.purge(" not in text, "V25 文档影响发生变化")
    else:
        require("documentToSave.save();" in text and "app.purge(PurgeTarget.ALLCACHES)" in text
                and "app.activeDocument.close(SaveOptions.DONOTSAVECHANGES)" in text,
                "V33 保存、清理或关闭逻辑需重新评估")


def audit_batch(item, require, inputs, template):
    # Check a locked set of files without executing JSX or passing it to assemble().
    require(item["status"] == "blocked" and "inputs" not in item and item["hold"]
            and set(item["reviewInputs"]) == inventory(item, BATCH, require)
            and set(item["templates"]) == {"batch-expected.md"}, "V33 仅可静态检查")
    template("batch-expected.md", item["templates"]["batch-expected.md"])
    data = inputs(item["sourceCommit"], {"inputs": item["reviewInputs"]})
    check_script(data[item["entry"]], BATCH, require)
    return photoshop_batch.inspect(data[item["entry"]], require)


def assemble(item, source, require, offline, template):
    validate(item, require)
    path = item["entry"]
    check_script(source[path], SINGLE, require)
    entry = PurePosixPath(path).name
    files = {entry: source[path], "EXAMPLE.md": offline(source[item["example"]]).encode()}
    for name, dest in GUIDES.items():
        files[dest] = template(name, item["templates"][name])
    start = ("**成功后会关闭输入文档且不回存，确认覆盖可能改写已有输出。** "
             "先读[安全说明](SAFETY.md)，只在 Photoshop 中打开已保存的测试副本。"
             f"按[练习](EXAMPLE.md)准备素材，通过「文件 → 脚本 → 浏览」选择 `{entry}`，"
             "再核对[预期结果](EXPECTED_RESULTS.md)。")
    return entry, files, start
