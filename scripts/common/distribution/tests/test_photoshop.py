"""Packaging does not run a host or rewrite the production script."""
import json
from pathlib import Path
import sys
import unittest

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import candidate as kit
from profiles import photoshop as ps


class Photoshop(unittest.TestCase):
    def setUp(self):
        self.commit, self.items = kit.load()

    def test_original_script_and_warnings(self):
        files = kit.archive(self.commit, self.items, ps.SINGLE)[2]
        meta = json.loads(files["PACKAGE.json"])
        self.assertEqual(kit.sha(files[meta["entry"]]), "f844b1fe2d963c6a1ec52dff33a562fd22d277e7ac1eb4863fc021a9c2159ddf")
        self.assertEqual(meta["riskLevel"], "high")
        self.assertEqual(meta["sourceVersion"], "25")
        self.assertEqual(meta["sideEffects"], ps.EFFECTS[ps.SINGLE])
        self.assertTrue({"SAFETY.md", "EXPECTED_RESULTS.md", "EXAMPLE.md"} <= files.keys())
        self.assertIn("不回存", files["README.md"].decode())
        self.assertFalse(meta["publish"])

    def test_batch_cannot_be_enabled_by_status_or_profile(self):
        item = self.items[ps.BATCH]
        ps.audit_batch(item, kit.require, kit.inputs, kit.template)
        for profile in ("photoshop", "illustrator"):
            changed = dict(item, status="preview", hold="", profile=profile, revision=1,
                           inputs=item["reviewInputs"], notice="test", changes="test")
            del changed["reviewInputs"]
            with self.assertRaises(ValueError):
                kit.validate_item(changed)
            with self.assertRaises(ValueError):
                kit.component(self.commit, changed)

    def test_incomplete_sources_and_risk_drift(self):
        item = self.items[ps.SINGLE]
        for field, value in (("riskLevel", "medium"), ("sideEffects", []), ("templates", {}),
                             ("inputs", {item["entry"]: "0" * 64}), ("version", "33")):
            with self.subTest(field=field), self.assertRaises(ValueError):
                kit.validate_item(dict(item, **{field: value}))
        with self.assertRaises(ValueError):
            kit.validate_declaration(dict(item, verification={"host": "passed"}), False)
        bad = dict(item, templates={**item["templates"], "photoshop-safety.md": "0" * 64})
        with self.assertRaises(ValueError):
            kit.component(self.commit, bad)

    def test_batch_review_rejects_unapproved_files(self):
        item = self.items[ps.BATCH]
        bad = dict(item, reviewInputs={**item["reviewInputs"], "unexpected.jsx": "0" * 64})
        with self.assertRaises(ValueError):
            ps.audit_batch(bad, kit.require, kit.inputs, kit.template)
