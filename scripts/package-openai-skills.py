#!/usr/bin/env python3
"""Generate OpenAI instructions from the existing portable compiler, never upload."""

import argparse
import hashlib
import importlib.util
import json
from pathlib import Path
import posixpath
import re
import sys
import tempfile
import zipfile

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[1]
VERSION = '1.2.0'


def compiler():
    # One reviewed instruction-only transformation, not a second skill tree.
    # Calling entries() never writes or regenerates the Claude candidacy.
    spec = importlib.util.spec_from_file_location('portable_skills', ROOT / 'scripts/package-claude-directory.py')
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def entries():
    source = compiler()
    portable = source.entries()
    files = {name: data for name, data in portable.items()
             if name == 'LICENSE' or name.startswith(('skills/', 'examples/'))}
    old_notice = source.NOTICE.encode()
    notice = old_notice.replace(b'Claude Directory skills edition', b'UI Craft skills-only edition')
    for name in files:
        if name.endswith('.md'):
            files[name] = files[name].replace(old_notice, notice)
    canonical = json.loads((ROOT / '.codex-plugin/plugin.json').read_text())
    interface = dict(canonical['interface'])
    interface['longDescription'] = (
        '29 design-engineering skills for interfaces, tokens, typography, motion, '
        'accessibility and manual quality reviews. Instructions and self-contained '
        'references only; no MCP server, hooks or executable helpers. '
        'Automated detector scores and browser measurements are not included. '
        'Use authorized host tools or provide source and screenshots; otherwise '
        'receive proposed artifacts as text. No UI Craft account or backend required.')
    interface['privacyPolicyURL'] = 'https://github.com/educlopez/ui-craft/blob/main/plugins/openai-skills/PRIVACY.md'
    interface['composerIcon'] = interface['logo'] = './assets/icon.png'
    manifest = {key: canonical[key] for key in ('name', 'author', 'homepage', 'repository', 'license')}
    manifest.update({
        '$schema': 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json',
        'version': VERSION,
        'description': 'Design-engineering skills and manual UI quality workflows. No MCP required.',
        'extensions': {'com.openai': {'interface': interface}},
    })
    files['plugin.json'] = (json.dumps(manifest, indent=2) + '\n').encode()
    files['assets/icon.png'] = (ROOT / 'experiments/skills-mcp/assets/icon.png').read_bytes()
    files['PRIVACY.md'] = (ROOT / 'plugins/openai-skills/PRIVACY.md').read_bytes()
    files['README.md'] = ('''# UI Craft — skills-only edition

29 design-engineering skills generated from the same UI Craft sources as the
full local plugin. Includes focused design workflows and self-contained manual
references. No MCP server, automatic hooks, executable helpers or review agents
are included. No UI Craft backend or account is required.

Use the start skill for orientation. Skill invocation syntax depends on the
host. Only one UI Craft edition should be active in a session.
Optional authorized host tools can read/edit project files or inspect supplied
screenshots. Without those capabilities, return proposed text. Never claim
deterministic detector results, UICraftScore, seeded draws or browser metrics.

The full local MCP edition remains separately available. Installing this package
does not install, launch or configure it. Future MCP addition to this directory
listing is not promised; OpenAI currently does not support adding MCP to an
existing skills-only listing.

- [Documentation](https://ui-craft.smoothui.dev/docs)
- [Support](https://github.com/educlopez/ui-craft/issues)
- [Privacy](PRIVACY.md)
- [License](LICENSE)
''').encode()
    validate(files)
    return files


def validate(files):
    manifest = json.loads(files['plugin.json'])
    if manifest.get('name') != 'ui-craft' or manifest.get('version') != VERSION:
        raise ValueError('Existing OpenAI identity and new edition version required')
    if set(manifest) != {'$schema', 'name', 'version', 'description', 'author', 'homepage', 'repository', 'license', 'extensions'}:
        raise ValueError('Unexpected manifest capabilities')
    if set(manifest['extensions']) != {'com.openai'} or set(manifest['extensions']['com.openai']) != {'interface'}:
        raise ValueError('Unexpected extension capabilities')
    for key in ('logo', 'composerIcon'):
        if manifest['extensions']['com.openai']['interface'][key].removeprefix('./') not in files:
            raise ValueError('Missing listing icon')
    identities = set()
    for name, data in files.items():
        if name.startswith('/') or '..' in Path(name).parts or '\\' in name:
            raise ValueError(f'Unsafe archive path: {name}')
        if name == 'assets/icon.png':
            if not data.startswith(b'\x89PNG\r\n\x1a\n'):
                raise ValueError('Invalid PNG icon')
            continue
        if not (name in {'plugin.json', 'LICENSE', 'PRIVACY.md', 'README.md'} or
                name.startswith(('skills/', 'examples/')) and name.endswith('.md')):
            raise ValueError(f'Disallowed file: {name}')
        text = data.decode('utf-8')
        if '\0' in text or text.startswith('#!'):
            raise ValueError(f'Executable or binary text: {name}')
        if name.endswith('.md'):
            for forbidden in ('npx ', 'uvx ', 'node scripts/', 'scripts/fold/', '`route_task`', '`fold_candidates`', '`check_fold`', '`ux_coverage`', '`score_ui`'):
                if forbidden in text:
                    raise ValueError(f'Unadapted tool dependency in {name}: {forbidden}')
            for link in re.findall(r'\]\(([^\s)]+)\)', text):
                if '://' in link or link.startswith(('#', 'mailto:')):
                    continue
                dest = posixpath.normpath(posixpath.join(posixpath.dirname(name), link.split('#')[0]))
                if dest not in files:
                    raise ValueError(f'Broken package link: {name} -> {link}')
        if name.endswith('/SKILL.md'):
            match = re.search(r'^name: (.+)$', text, re.M)
            if not match or match[1] in identities:
                raise ValueError(f'Missing or duplicate skill: {name}')
            if 'UI Craft skills-only edition: instructions only' not in text:
                raise ValueError(f'Missing capability notice: {name}')
            identities.add(match[1])
    if len(identities) != 29:
        raise ValueError(f'Expected 29 unique skills, got {len(identities)}')


def build(out=None):
    files = entries()
    dest = Path(out or ROOT / 'dist' / f'ui-craft-openai-skills-{VERSION}.zip')
    dest.parent.mkdir(parents=True, exist_ok=True)
    # Create bytes before replacing anything; immutable versions must not silently drift.
    import io
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, 'w', zipfile.ZIP_DEFLATED) as archive:
        for name, data in sorted(files.items()):
            item = zipfile.ZipInfo(name, (2026, 1, 1, 0, 0, 0))
            item.compress_type = zipfile.ZIP_DEFLATED
            item.create_system = 3
            item.external_attr = 0o100644 << 16
            archive.writestr(item, data)
    data = buffer.getvalue()
    if dest.exists():
        if dest.read_bytes() != data:
            raise ValueError(f'Different bytes already exist at {dest}; review and bump edition version')
    else:
        # Stage on the same filesystem; an interrupted write must never expose a partial ZIP.
        pending = None
        try:
            with tempfile.NamedTemporaryFile(dir=dest.parent, delete=False) as staged:
                pending = Path(staged.name)
                staged.write(data)
            pending.replace(dest)
        finally:
            if pending is not None:
                pending.unlink(missing_ok=True)
    print(json.dumps({'archive': str(dest), 'version': VERSION,
        'skills': 29, 'files': len(files), 'sha256': hashlib.sha256(data).hexdigest(),
        'uploaded': False, 'submitted': False, 'published': False}, indent=2))
    return dest


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path)
    build(parser.parse_args().out)
