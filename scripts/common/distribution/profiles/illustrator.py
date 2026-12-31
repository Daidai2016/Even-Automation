"""Only reviewed single-file Illustrator scripts can use this profile."""
from pathlib import PurePosixPath
import re


def validate(item, require):
    key = item["id"]
    stem = key.replace("-", "_")
    expected = f"scripts/illustrator/jsx/{stem}_v{item['version']}.jsx"
    require(item["type"] == "jsx" and item["entry"] == expected
            and item["documentation"] == f"scripts/illustrator/docs/{key}.md"
            and item["example"] == f"scripts/illustrator/examples/{key}/README.md"
            and set(item["inputs"]) == {expected, item["documentation"], item["example"]},
            "只支持登记的 Illustrator 单文件脚本")


def assemble(item, source, require, offline):
    path = item["entry"]
    entry = PurePosixPath(path).name
    require(source[path].decode("utf-8-sig").startswith("#target illustrator")
            and not re.search(rb"#include|evalFile\s*\(", source[path]), "脚本宿主或依赖发生变化")
    files = {entry: source[path], "EXAMPLE.md": offline(source[item["example"]]).encode()}
    start = ("请先用副本打开测试文件，在 Illustrator 中通过「文件 → 脚本 → 其他脚本」"
             f"选择 `{entry}`。先做 [示例](EXAMPLE.md)，检查目标及未选范围，再决定是否另存。")
    return entry, files, start
