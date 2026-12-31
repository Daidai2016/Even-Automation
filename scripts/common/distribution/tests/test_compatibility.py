"""Golden V1 archives and per-component isolation, also usable outside Git."""
import copy
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import candidate as kit
import versions


# Captured with the V1.0.0 builder before migration, including the original bundle.
GOLDEN = {
    "artboard-rename": "fa6fb058fe4b170dcd3d9007a5f784ee0d92b2ef5b4fa110712386270d4f3d52",
    "western-text-format": "e721b8ae0f2d75ed9fb9da7708837fb2108ef621aae174aea7b15f3491088989",
    "illustrator": "060dc6cf80172b4d82fac52d4e7a42de855eb8433d73089a5a46b865728982cc"
}


class Compatibility(unittest.TestCase):
    def setUp(self):
        self.commit, self.entries = versions.frozen(list(GOLDEN)[-1], "v0.1.0-r1")
        self.keys = list(GOLDEN)
        self.key = self.keys[0]
        self.bundle = self.keys[-1]

    def test_unchanged_archives(self):
        for name, digest in GOLDEN.items():
            with self.subTest(name=name):
                archive = kit.archive(self.commit, self.entries, name)
                self.assertEqual(kit.sha(archive[1]), digest)

    def test_cli_upgrade_does_not_rewrite_existing_archives(self):
        with patch.object(kit, "VERSION", "9.9.9"):
            for key, digest in {
                "artboard-rename": "fa6fb058fe4b170dcd3d9007a5f784ee0d92b2ef5b4fa110712386270d4f3d52",
                "western-text-format": "e721b8ae0f2d75ed9fb9da7708837fb2108ef621aae174aea7b15f3491088989",
                "illustrator": "060dc6cf80172b4d82fac52d4e7a42de855eb8433d73089a5a46b865728982cc"
            }.items():
                with self.subTest(key=key):
                    self.assertEqual(kit.sha(kit.archive(self.commit, self.entries, key)[1]), digest)

    def test_read_v1_without_new_fields(self):
        config = {"repository": kit.REPOSITORY, "sourceCommit": self.commit,
                  "schemaVersion": 1, "packages": [], "bundles": []}
        for name in GOLDEN:
            item = self.entries[name]
            legacy = {k: v for k, v in item.items() if k not in kit.V2_FIELDS}
            config["bundles" if "members" in legacy else "packages"].append(legacy)
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp).resolve()
            (root / "packages.json").write_bytes(kit.encode(config))
            with patch.object(kit, "HERE", root), patch.object(kit, "ROOT", root):
                pin, entries = kit.load()
        for name, digest in GOLDEN.items():
            self.assertEqual(kit.sha(kit.archive(pin, entries, name)[1]), digest)

    def test_independent_revision(self):
        other = self.keys[1]
        self.entries[other]["revision"] += 1
        for name in GOLDEN:
            output = kit.archive(self.commit, self.entries, name)[1]
            self.assertEqual(kit.sha(output) == GOLDEN[name], name == self.key)

    def test_source_pin_is_per_component(self):
        # An unusable global default must not affect an explicit component pin.
        output = kit.archive("0" * 40, self.entries, self.key)
        self.assertEqual(kit.sha(output[1]), GOLDEN[self.key])
        item = self.entries[self.key]
        for field, value in (("sourceCommit", "main"), ("packageFormat", 99),
                             ("permissions", []), ("verification", {"host": "passed"})):
            with self.subTest(field=field), self.assertRaises(ValueError):
                kit.validate_declaration(dict(item, **{field: value}), False)

    def test_no_implicit_new_profiles(self):
        item = copy.deepcopy(self.entries[self.key])
        item["profile"] = "unknown-profile"
        with self.assertRaises(ValueError):
            kit.validate_item(item)

    def test_format2_collection_tracks_its_members(self):
        item = self.entries[self.bundle]
        item["packageFormat"] = 2
        data = kit.archive(self.commit, self.entries, self.bundle)[2]
        meta = json.loads(data["PACKAGE.json"])
        self.assertEqual(meta["memberCommits"], {k: self.entries[k]["sourceCommit"] for k in item["members"]})
        self.assertFalse(meta["publish"])


if __name__ == "__main__":
    unittest.main()
