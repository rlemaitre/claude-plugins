#!/usr/bin/env bash
# Re-records an eval's history_file: runs PROMPT once with this plugin in a fresh copy of FIXTURE, then keeps only the
# conversation (no context attachments, no thinking blocks), rewrites local paths, and refuses to write the result if
# anything personal remains. Beside OUT it writes workspace.patch, the changes the run made to the fixture, for the
# case's scaffold to apply. Run it again after changing a skill the recorded conversation loads.
# Usage: record-history.sh FIXTURE PROMPT OUT
set -euo pipefail

fixture="$(cd "$(dirname "$1")" && pwd -P)/$(basename "$1")"
prompt="$2"
out="$3"
plugin="$(cd "$(dirname "$0")/../.." && pwd -P)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
work="$(cd "$work" && pwd -P)"

(cd "$work" && "$fixture")
# Rex's session hook would put Raph's terminal setup into the recording.
session="$(cd "$work" && env -u REX_BLOCK -u REX_SERVER -u REX_SESSION claude -p --plugin-dir "$plugin" \
  --allowedTools Read Glob Grep Edit Write Bash --output-format json "$prompt" </dev/null 2>/dev/null |
  python3 -c 'import json,sys; print(json.load(sys.stdin)["session_id"])')"
transcript="$(find "$HOME/.claude/projects" -name "$session.jsonl" | head -1)"
git -C "$work" -c diff.noprefix=false -c diff.mnemonicPrefix=false diff >"$(dirname "$out")/workspace.patch"

python3 - "$transcript" "$out" "$work" "$plugin" "$HOME" <<'EOF'
import json, re, sys
src, out, work, plugin, home = sys.argv[1:]
kept, last = [], None
for row in map(json.loads, open(src)):
    if row.get("type") not in ("user", "assistant"):
        continue
    message = row.get("message", {})
    content = message.get("content")
    if isinstance(content, list):
        message["content"] = [b for b in content if b.get("type") not in ("thinking", "redacted_thinking")]
        if not message["content"]:
            continue
    keys = ("type", "uuid", "sessionId", "timestamp", "isMeta", "isSidechain", "userType", "version", "message",
            "toolUseResult")
    keep = {k: row[k] for k in keys if k in row}
    keep.update(parentUuid=last, cwd="/workspace")
    last = row["uuid"]
    kept.append(keep)
text = "".join(json.dumps(k, ensure_ascii=False) + "\n" for k in kept)
text = text.replace(work + "/", "").replace(work, ".").replace(plugin, "${CLAUDE_PLUGIN_ROOT}").replace(home, "~")
text = re.sub(r"/private/tmp/[^\"\s\\]*|/var/folders/[^\"\s\\]*", "<tmp>", text)
leaks = re.findall(r"/Users/|[\w.+-]+@[\w-]+\.[a-z]{2,}|CLAUDE\.md \(user's private", text)
if leaks:
    sys.exit(f"record-history: refusing to write {out}: personal data left: {sorted(set(leaks))[:5]}")
open(out, "w").write(text)
print(f"{len(kept)} conversation rows written to {out}")
EOF
