"""Allowlisted host profiles. Blocked tools never reach these functions."""
from . import illustrator

DEFAULT = "illustrator"


def validate(item, require):
    require(item.get("profile", DEFAULT) == DEFAULT and not item.get("templates")
            and not item.get("licenseFiles"), "只允许 Illustrator 单文件规则")
    illustrator.validate(item, require)


def assemble(item, source, require, text_ok, offline, template):
    return illustrator.assemble(item, source, require, offline)
