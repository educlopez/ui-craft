"""Regression tests for the instruction-only Claude Directory edition."""
import hashlib
import importlib.util
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
import zipfile
from contextlib import redirect_stdout
import io

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[1]


class ClaudeDirectoryTests(unittest.TestCase):
    def setUp(self):
        spec = importlib.util.spec_from_file_location('claude_directory', ROOT / 'scripts/package-claude-directory.py')
        self.module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(self.module)
        self.temp = tempfile.TemporaryDirectory(prefix='ui-craft-claude-directory-')
        self.addCleanup(self.temp.cleanup)
        self.module.OUTPUT = Path(self.temp.name).resolve() / 'plugin'
        self.module.ZIP = Path(self.temp.name) / 'plugin.zip'

    def quiet_build(self, check=False):
        with redirect_stdout(io.StringIO()):
            self.module.build(check)

    def test_generated_checkout_is_current(self):
        self.module.OUTPUT = ROOT / 'plugins/claude-directory'
        self.quiet_build(check=True)

    def test_archive_is_reproducible_and_has_only_skills(self):
        self.quiet_build()
        first = self.module.ZIP.read_bytes()
        self.quiet_build()
        self.assertEqual(first, self.module.ZIP.read_bytes())
        with zipfile.ZipFile(self.module.ZIP) as z:
            self.assertIsNone(z.testzip())
            self.assertEqual(len([n for n in z.namelist() if n.endswith('/SKILL.md')]), 29)
            self.assertFalse(any(n.startswith(('agents/', 'hooks/', 'scripts/', '.claude/', '.codex/')) for n in z.namelist()))
            self.assertNotIn('.mcp.json', z.namelist())
            self.assertNotIn('.claude-plugin/icon.png', z.namelist())
            manifest = json.loads(z.read('.claude-plugin/plugin.json'))
            self.assertEqual(manifest['version'], '1.0.3')
            self.assertNotIn('icon', manifest)
            self.assertTrue(all(n.endswith(('.md', '.json')) or n == 'LICENSE' for n in z.namelist()))
            self.assertEqual(manifest['privacyPolicyUrl'], 'https://github.com/educlopez/ui-craft/blob/main/plugins/claude-directory/PRIVACY.md')
            self.assertEqual(manifest['termsOfServiceUrl'], 'https://github.com/educlopez/ui-craft/blob/main/plugins/claude-directory/LICENSE')
            self.assertTrue(all((x.external_attr >> 16) & 0o111 == 0 for x in z.infolist()))

    def test_images_fonts_and_manifest_icon_are_rejected(self):
        for name in ('.claude-plugin/icon.png', 'skills/ui-craft/icon.jpg',
                     'skills/ui-craft/icon.svg', 'examples/font.woff2'):
            files = self.module.entries()
            files[name] = b'asset'
            with self.subTest(name=name), self.assertRaisesRegex(ValueError, 'Disallowed package path'):
                self.module.validate(files)
        files = self.module.entries()
        manifest = json.loads(files['.claude-plugin/plugin.json'])
        manifest['icon'] = 'https://example.com/icon.png'
        files['.claude-plugin/plugin.json'] = json.dumps(manifest).encode()
        with self.assertRaisesRegex(ValueError, 'Unexpected manifest'):
            self.module.validate(files)

    def test_complete_plugin_inputs_are_unchanged(self):
        paths = subprocess.check_output(['git', 'ls-files', '-z', 'skills', 'commands', 'agents', 'hooks', '.claude-plugin', '.cursor-plugin', '.codex-plugin', '.codex/skills', '.mcp.json', 'scripts/fold/classes.mjs'], cwd=ROOT).decode().split('\0')
        before = {n: hashlib.sha256((ROOT / n).read_bytes()).digest() for n in paths if n}
        self.quiet_build()
        after = {n: hashlib.sha256((ROOT / n).read_bytes()).digest() for n in before}
        self.assertEqual(before, after)

    def test_manual_fallbacks_preserve_routing_and_no_fake_measurements(self):
        files = self.module.entries()
        main = files['skills/ui-craft/SKILL.md'].decode()
        for rung in ['0 · Ask', '1 · Direct', '2 · Persist', '3 · Review']:
            self.assertIn(rung, main)
        self.assertNotIn('Delegate `ui-craft:', main)
        self.assertIn('Manual anti-slop review', files['skills/finalize/SKILL.md'].decode())
        self.assertIn('judged selection', files['skills/craft/SKILL.md'].decode())
        self.assertIn('matching archetype', files['skills/harden/SKILL.md'].decode())
        for name, data in files.items():
            if name.endswith('/SKILL.md'):
                self.assertIn('Do not\ninstall or launch UI Craft tools', data.decode())

    def test_tool_dependency_and_broken_link_fail_closed(self):
        for added, message in [('Call `score_ui` now.', 'Unadapted tool'), ('[missing](missing.md)', 'Broken package link')]:
            with self.subTest(added=added):
                files = self.module.entries()
                files['skills/craft/SKILL.md'] += ('\n' + added).encode()
                with self.assertRaisesRegex(ValueError, message):
                    self.module.validate(files)

    def test_executables_and_mcp_config_are_rejected(self):
        for name, data in [('scripts/run.mjs', b'alert(1)'), ('.mcp.json', b'{}'), ('skills/ui-craft/run.md', b'#!/bin/sh\n')]:
            with self.subTest(name=name):
                files = self.module.entries()
                files[name] = data
                with self.assertRaises(ValueError):
                    self.module.validate(files)
        files = self.module.entries()
        manifest = json.loads(files['.claude-plugin/plugin.json'])
        manifest['hooks'] = './hooks/hooks.json'
        files['.claude-plugin/plugin.json'] = json.dumps(manifest).encode()
        with self.assertRaisesRegex(ValueError, 'manifest capabilities'):
            self.module.validate(files)

    def test_duplicate_skills_and_scanner_limits_are_rejected(self):
        for mutation in ['duplicate', 'large', 'many']:
            with self.subTest(mutation=mutation):
                files = self.module.entries()
                if mutation == 'duplicate':
                    files['skills/craft/SKILL.md'] = files['skills/start/SKILL.md']
                elif mutation == 'large':
                    files['README.md'] = b'a' * (256 * 1024 + 1)
                else:
                    files.update({f'examples/{i}.md': b'text' for i in range(513)})
                with self.assertRaises(ValueError):
                    self.module.validate(files)

    def test_aggregate_limit_counts_every_text_byte(self):
        files = self.module.entries()
        size = sum(map(len, files.values()))
        remaining = self.module.MAX_NON_IMAGE_BYTES - size
        self.assertGreater(remaining, 0)
        # Spread padding over existing regular files to stay below each file cap.
        half = remaining // 2
        files['README.md'] += b' ' * half
        files['PRIVACY.md'] += b' ' * (remaining - half)
        self.module.validate(files)
        files['README.md'] += 'é'.encode('utf-8')
        with self.assertRaisesRegex(ValueError, 'aggregate non-image limit'):
            self.module.validate(files)

    def test_release_has_headroom_and_all_compact_references(self):
        files = self.module.entries()
        size = sum(map(len, files.values()))
        self.assertLessEqual(size, self.module.RELEASE_NON_IMAGE_BUDGET)
        for name in self.module.COMPACT_REFERENCES:
            source = ROOT / 'scripts/claude-directory/references' / f'{name}.md'
            self.assertEqual(files[f'skills/ui-craft/references/{name}.md'], source.read_bytes())
        self.module.RELEASE_NON_IMAGE_BUDGET = size - 1
        with self.assertRaisesRegex(ValueError, 'release budget'):
            self.quiet_build()

    def test_restricted_instruction_names_are_rejected(self):
        for name in ('CLAUDE.md', 'CLAUDE.local.md', 'AGENTS.md', 'agents.md', 'Claude.MD'):
            files = self.module.entries()
            files[f'skills/ui-craft/references/{name}'] = b'Instructions'
            with self.assertRaisesRegex(ValueError, 'Restricted instruction filename'):
                self.module.validate(files)

    def test_manual_review_reference_avoids_reserved_agents_basename(self):
        files = self.module.entries()
        self.assertNotIn('skills/ui-craft/references/agents.md', files)
        self.assertIn('skills/ui-craft/references/manual-review-lenses.md', files)
        self.assertFalse(any('agents.md' in data.decode('utf-8')
                             for name, data in files.items() if name.endswith('.md')))

    def test_unknown_output_and_symlink_are_not_overwritten(self):
        self.quiet_build()
        sentinel = self.module.OUTPUT / 'personal.md'
        sentinel.write_text('keep me')
        with self.assertRaisesRegex(ValueError, 'Unexpected output'):
            self.quiet_build()
        self.assertEqual(sentinel.read_text(), 'keep me')
        sentinel.unlink()
        skill = self.module.OUTPUT / 'README.md'
        skill.unlink()
        target = Path(self.temp.name) / 'private.md'
        target.write_text('private')
        skill.symlink_to(target)
        with self.assertRaisesRegex(ValueError, 'output symlink'):
            self.quiet_build()
        self.assertEqual(target.read_text(), 'private')

    def test_untracked_personal_skills_never_enter_edition(self):
        fixture = Path(self.temp.name) / 'repo'
        tracked = subprocess.check_output(['git', 'ls-files', '-z', '.codex/skills', 'examples'], cwd=ROOT).decode().split('\0')
        inputs = [n for n in tracked if n] + ['LICENSE', 'scripts/fold/classes.mjs']
        inputs += [f'scripts/claude-directory/references/{n}.md'
                   for n in self.module.COMPACT_REFERENCES]
        for name in inputs:
            dest = fixture / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(ROOT / name, dest)
        for args in [['git', 'init', '--quiet'], ['git', 'add', '--force', '.']]:
            subprocess.run(args, cwd=fixture, check=True, capture_output=True, timeout=10)
        private = fixture / '.codex/skills/personal/SKILL.md'
        private.parent.mkdir(parents=True)
        private.write_text('---\nname: personal\n---\nprivate\n')
        self.module.ROOT = fixture
        files = self.module.entries()
        self.assertNotIn('skills/personal/SKILL.md', files)
        compact = fixture / 'scripts/claude-directory/references/coverage.md'
        compact.unlink()
        compact.symlink_to(private)
        with self.assertRaisesRegex(ValueError, 'regular compact reference'):
            self.module.entries()
        compact.unlink()
        shutil.copyfile(ROOT / 'scripts/claude-directory/references/coverage.md', compact)
        reference = fixture / '.codex/skills/ui-craft/references/coverage.md'
        original = reference.read_bytes()
        reference.write_bytes(original + b'\nNew canonical rule.\n')
        with self.assertRaisesRegex(ValueError, 'Compact reference needs review'):
            self.module.entries()
        reference.write_bytes(original)
        canonical = fixture / '.codex/skills/craft/SKILL.md'
        canonical.unlink()
        canonical.symlink_to(private)
        with self.assertRaisesRegex(ValueError, 'regular source'):
            self.module.entries()


if __name__ == '__main__':
    unittest.main()
