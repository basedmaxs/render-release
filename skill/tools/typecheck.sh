#!/usr/bin/env bash
# Type-check a project's src/*.ts:  bash tools/typecheck.sh <project_dir>
# Needs npm (network on the first run). build.mjs only STRIPS types, so run this to catch type errors.
set -e
KIT="$(cd "$(dirname "$0")/.." && pwd)"; P="$(cd "${1:?project dir}" && pwd)"; T="${TYPECHECK_DIR:-/tmp/ricksmatch-types}"
if [ ! -x "$T/node_modules/.bin/tsc" ]; then
  mkdir -p "$T"; (cd "$T" && npm i --loglevel=error --no-audit --no-fund --legacy-peer-deps typescript@5.9.3 @types/three@0.187.0 postprocessing@6.39.0 three@0.187.0)
fi
rm -rf "$T/src" "$T/types"; cp -r "$P/src" "$T/src"; cp -r "$KIT/tools/types" "$T/types"
cat > "$T/tsconfig.json" <<'J'
{ "compilerOptions": { "target": "es2022", "module": "esnext", "moduleResolution": "bundler", "noEmit": true, "skipLibCheck": true,
    "strict": false, "lib": ["es2022", "dom"], "types": [], "baseUrl": ".",
    "paths": { "three": ["node_modules/@types/three"], "three/examples/jsm/*": ["node_modules/@types/three/examples/jsm/*"] } },
  "include": ["src/*.ts", "types/*.d.ts"] }
J
(cd "$T" && node_modules/.bin/tsc -p tsconfig.json) && echo "typecheck: OK"
