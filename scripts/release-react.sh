#!/usr/bin/env bash
#
# Cut a git-installable release of @marcuswishart/emoji-picker-react.
#
# Why this exists: a git dependency can't point at a subdirectory — `bun add
# github:marcuswishart/emoji-picker` installs the *monorepo root*, which is `private: true` with no
# `main` and no `exports`, so nothing is importable. Nor can you build on install: bun blocks a git
# dep's postinstall scripts by default, and even with `trustedDependencies` it doesn't install a git
# dep's devDependencies, so `tsc` / `tailwindcss` wouldn't exist to run.
#
# So the ref you install from has to *already contain built output, with a package.json at its
# root*. This script assembles exactly that and force-pushes it to an orphan `release/react` branch,
# then tags it.
#
# Install the TAG, never the branch:
#
#   bun add @marcuswishart/emoji-picker-react@github:marcuswishart/emoji-picker#react-v0.1.0
#
# bun pins the resolved commit SHA in bun.lock, and a force-pushed branch can have its old SHA
# garbage-collected — which breaks `bun install --frozen-lockfile` in CI months later, with a
# thoroughly confusing error. A tag stays put.
#
# Usage: scripts/release-react.sh [--dry-run]

set -euo pipefail

DRY_RUN=false
[[ "${1:-}" == "--dry-run" ]] && DRY_RUN=true

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

PKG="$ROOT/packages/react"
STAGE="$ROOT/.release/react"
REMOTE="$(git remote get-url origin)"
VERSION="$(node -p "require('$PKG/release.package.json').version")"
TAG="react-v$VERSION"

echo "==> Building @marcuswishart/emoji-picker-react $VERSION"
bun install
bun run --filter '@marcuswishart/emoji-picker-core' build
bun run --filter '@marcuswishart/emoji-picker-react' build

echo "==> Assembling $STAGE"
rm -rf "$STAGE"
mkdir -p "$STAGE/dist"
cp -r "$PKG/dist/." "$STAGE/dist/"
cp "$PKG/release.package.json" "$STAGE/package.json"
cp "$PKG/README.md" "$STAGE/README.md"
cp "$ROOT/LICENSE" "$STAGE/LICENSE"

# Vendor the core. `packages/react` imports it as `@marcuswishart/emoji-picker-core`, which resolves
# through the workspace and to *nothing* outside it — so its build lands in `dist/_core` and every
# bare specifier (in .js and in .d.ts alike) is rewritten to point there. `./_core/index.js` also
# resolves for types: TypeScript maps the .js specifier to `_core/index.d.ts`.
mkdir -p "$STAGE/dist/_core"
cp -r "$ROOT/packages/core/dist/." "$STAGE/dist/_core/"

# Match either quote style and put the same one back — tsc emits whatever the source used, and the
# source's quotes are the formatter's business, not ours.
SPECIFIER="[\"']\@marcuswishart/emoji-picker-core[\"']"

# Source maps reference `../src`, which the release doesn't ship.
find "$STAGE/dist" -name '*.map' -delete
find "$STAGE/dist" \( -name '*.js' -o -name '*.d.ts' \) -print0 |
  xargs -0 perl -0777 -pi -e "
    s{([\"'])\@marcuswishart/emoji-picker-core\1}{\$1./_core/index.js\$1}g;
    s{\n?//# sourceMappingURL=[^\n]*}{}g;
  "

echo "==> Verifying"
if grep -rlE "$SPECIFIER" "$STAGE/dist" >/dev/null 2>&1; then
  echo "FAIL: unresolved core specifier left in the payload:" >&2
  grep -rnE "$SPECIFIER" "$STAGE/dist" >&2
  exit 1
fi
for f in dist/index.js dist/index.d.ts dist/iconify.js dist/iconify.d.ts dist/core.js \
  dist/core.d.ts dist/styles.css dist/_core/index.js dist/_core/index.d.ts \
  package.json README.md LICENSE; do
  [[ -f "$STAGE/$f" ]] || { echo "FAIL: missing $f" >&2; exit 1; }
done
# Every specifier in the payload has to be reachable from a consumer: relative ones must point at a
# file that's actually here, and bare ones must be declared in the release package.json. This is the
# check that would have caught the core being left unvendored.
node -e "
  const { readdirSync, readFileSync, existsSync } = require('fs');
  const { join, dirname, resolve } = require('path');

  const stage = '$STAGE';
  const p = require(join(stage, 'package.json'));
  if (p.private) throw new Error('release package.json must not be private');

  const declared = new Set([
    ...Object.keys(p.dependencies ?? {}),
    ...Object.keys(p.peerDependencies ?? {}),
    'react/jsx-runtime',
    p.name, // doc comments quote the package's own subpath imports
  ]);
  for (const d of Object.values(p.dependencies ?? {})) {
    if (d.startsWith('workspace:')) throw new Error('workspace: dep survived into the release');
  }

  const walk = (dir) =>
    readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
    );
  const files = walk(join(stage, 'dist')).filter((f) => /\.(js|d\.ts)\$/.test(f));

  const SPEC = /(?:from|import|require)\s*\(?\s*['\"]([^'\"]+)['\"]/g;
  const bad = [];
  for (const file of files) {
    const src = readFileSync(file, 'utf8');
    for (const [, spec] of src.matchAll(SPEC)) {
      if (spec.startsWith('.')) {
        const target = resolve(dirname(file), spec);
        const dts = target.replace(/\.js\$/, '.d.ts');
        if (!existsSync(target) && !existsSync(dts)) bad.push(\`\${file}: missing \${spec}\`);
      } else {
        const pkg = spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0];
        if (!declared.has(pkg) && !declared.has(spec)) bad.push(\`\${file}: undeclared \${spec}\`);
      }
    }
  }
  if (bad.length) throw new Error('unresolvable specifiers:\n  ' + bad.join('\n  '));
  console.log(\`    \${files.length} files, all specifiers resolve\`);
"

if [[ "$DRY_RUN" == true ]]; then
  echo "==> Dry run — payload left in $STAGE, nothing pushed."
  exit 0
fi

echo "==> Publishing $TAG to $REMOTE"
git -C "$STAGE" init -q
git -C "$STAGE" add -A
git -C "$STAGE" commit -qm "release @marcuswishart/emoji-picker-react v$VERSION"
git -C "$STAGE" push -q -f "$REMOTE" HEAD:refs/heads/release/react
git -C "$STAGE" tag -f "$TAG"
git -C "$STAGE" push -q -f "$REMOTE" "refs/tags/$TAG"

echo "==> Done. Consume it with:"
echo "    bun add @marcuswishart/emoji-picker-react@github:marcuswishart/emoji-picker#$TAG"
