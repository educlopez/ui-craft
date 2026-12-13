"""Skills-only OpenAI profile: no upload, install or Claude regeneration."""
from contextlib import redirect_stdout
import hashlib
import importlib.util
import io
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch
import zipfile

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[1]


class OpenAISkillsTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        spec = importlib.util.spec_from_file_location('openai_skills', ROOT / 'scripts/package-openai-skills.py')
        cls.module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(cls.module)

    def test_exact_identity_inventory_icon_and_no_mcp(self):
        files = self.module.entries()
        m = json.loads(files['plugin.json'])
        self.assertEqual(m['name'], 'ui-craft')
        self.assertEqual(m['version'], '1.2.0')
        self.assertNotIn('mcpServers', m)
        self.assertNotIn('requires_local_executor', m['extensions']['com.openai'])
        self.assertEqual(len([p for p in files if p.endswith('/SKILL.md')]), 29)
        self.assertEqual(files['assets/icon.png'], (ROOT / 'experiments/skills-mcp/assets/icon.png').read_bytes())
        for path in files:
            self.assertNotIn('.claude-plugin', path)
            self.assertNotIn('server/', path)
            self.assertNotIn('hooks/', path)
            self.assertNotIn('agents/', path)
            self.assertNotIn('mcp.json', path)

    def test_same_portable_skill_body_no_second_source_tree(self):
        c = self.module.compiler()
        source = c.entries()
        files = self.module.entries()
        for path, data in source.items():
            if path.startswith(('skills/', 'examples/')):
                expected = data.replace(c.NOTICE.encode(), c.NOTICE.replace('Claude Directory skills edition', 'UI Craft skills-only edition').encode())
                self.assertEqual(files[path], expected, path)

    def test_build_reproducible_no_source_or_candidate_writes(self):
        paths = subprocess.check_output(['git', 'ls-files', '-z'], cwd=ROOT).decode().split('\0')
        before = {p: hashlib.sha256((ROOT / p).read_bytes()).digest()
                  for p in paths if p and (ROOT / p).is_file()}
        with tempfile.TemporaryDirectory() as tmp, redirect_stdout(io.StringIO()):
            dest = Path(tmp) / 'edition.zip'
            self.module.build(dest)
            first = dest.read_bytes()
            with patch.object(Path, 'replace', side_effect=AssertionError('identical archive rewritten')):
                self.module.build(dest)
            self.assertEqual(first, dest.read_bytes())
            with zipfile.ZipFile(dest) as z:
                self.assertIsNone(z.testzip())
                self.assertEqual(len(z.namelist()), len(set(z.namelist())))
                self.assertTrue(all((i.external_attr >> 16) & 0o111 == 0 for i in z.infolist()))
            dest.write_bytes(b'other version')
            with self.assertRaisesRegex(ValueError, 'Different bytes'):
                self.module.build(dest)
        self.assertEqual(before, {p: hashlib.sha256((ROOT / p).read_bytes()).digest() for p in before})

    def test_failed_archive_commit_leaves_no_partial_or_temporary_file(self):
        with tempfile.TemporaryDirectory() as tmp, redirect_stdout(io.StringIO()):
            dest = Path(tmp) / 'edition.zip'
            with patch.object(Path, 'replace', side_effect=OSError('simulated commit failure')):
                with self.assertRaisesRegex(OSError, 'simulated commit failure'):
                    self.module.build(dest)
            self.assertEqual(list(Path(tmp).iterdir()), [])
            self.module.build(dest)
            self.assertTrue(dest.is_file())

    def test_capability_dependencies_paths_and_duplicates_fail_closed(self):
        for path, data in [('.mcp.json', b'{}'), ('server/index.mjs', b'code'),
                           ('skills/private/secret.md', b'#!/bin/sh\n'),
                           ('skills/ui-craft/missing.md', b'[bad](absent.md)'),
                           ('skills/ui-craft/install.md', b'npx something'),
                           ('../escape.md', b'escape')]:
            with self.subTest(path=path):
                files = self.module.entries()
                files[path] = data
                with self.assertRaises(ValueError):
                    self.module.validate(files)
        files = self.module.entries()
        files['skills/repeated/SKILL.md'] = files['skills/start/SKILL.md']
        with self.assertRaisesRegex(ValueError, 'duplicate'):
            self.module.validate(files)

    def test_claims_are_honest_and_missing_capabilities_fail(self):
        files = self.module.entries()
        self.assertIn('Manual anti-slop review', files['skills/finalize/SKILL.md'].decode())
        self.assertIn('judged selection', files['skills/craft/SKILL.md'].decode())
        files['skills/start/SKILL.md'] = files['skills/start/SKILL.md'].replace(b'UI Craft skills-only edition', b'Other edition')
        with self.assertRaisesRegex(ValueError, 'capability notice'):
            self.module.validate(files)


if __name__ == '__main__':
    unittest.main()
