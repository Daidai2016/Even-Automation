"""Allowlisted host profiles. Blocked tools never reach these functions."""
from . import illustrator, photoshop

DEFAULT = "illustrator"


def validate(item, require):
    if item.get("profile") == "photoshop":
        return photoshop.validate(item, require)
    require(item["id"] not in (photoshop.SINGLE, photoshop.BATCH)
            and ("buildRules" not in item or (item.get("buildRules") in ("1.4.0", "1.9.0")
            and item.get("profile") == DEFAULT)), "禁止将 Photoshop 脚本作为普通脚本打包")
    require(item.get("profile", DEFAULT) == DEFAULT and not item.get("templates")
            and (item.get("packageFormat") == 3 or not item.get("licenseFiles")), "只允许 Illustrator 单文件规则")
    illustrator.validate(item, require)


def assemble(item, source, require, text_ok, offline, template):
    if item.get("profile") == "photoshop":
        return photoshop.assemble(item, source, require, offline, template)
    return illustrator.assemble(item, source, require, offline)


def is_manifest(name, source):
    return False


def check_link(name, target, files, require, safe_name):
    return False
