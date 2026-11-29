#!/usr/bin/env bash
# UserPromptSubmit: one line when the prompt cache has expired (more than an hour since the last
# assistant turn) or the context has reached 200k tokens (once per session). Reads the transcript, the only place
# Claude Code exposes either. Prints the lines as hook JSON, shown to Raph (systemMessage) and added to the context;
# plain stdout would reach the model only.
set -euo pipefail
lines=()
input="$(cat)"
transcript="$(jq -r '.transcript_path // empty' <<<"$input")"
session="$(jq -r '.session_id // "unknown"' <<<"$input")"
[[ -f "$transcript" ]] || exit 0

last="$(tail -n 200 "$transcript" | jq -c 'select(.type == "assistant" and .message.usage)' 2>/dev/null | tail -n 1)"
[[ -n "$last" ]] || exit 0
read -r minutes tokens < <(jq -r '
  [((now - (.timestamp | sub("\\.[0-9]+Z$"; "Z") | fromdateiso8601)) / 60 | floor),
   (.message.usage | .input_tokens + .cache_read_input_tokens + .cache_creation_input_tokens)] | @tsv' <<<"$last")

if (( minutes > 60 )); then
  lines+=("kaizen: $(( minutes / 60 )) h since the last turn, the prompt cache has expired.")
fi
warned="${CLAUDE_PLUGIN_DATA:-/tmp}/context-warned-$session"
if (( tokens >= 200000 )) && [[ ! -e "$warned" ]]; then
  mkdir -p "$(dirname "$warned")" && touch "$warned"
  lines+=("kaizen: the context is at $(( tokens / 1000 ))k tokens.")
fi

(( ${#lines[@]} )) || exit 0
printf '%s\n' "${lines[@]}" | jq -Rsc 'rtrimstr("\n") as $m
  | {systemMessage: $m, hookSpecificOutput: {hookEventName: "UserPromptSubmit", additionalContext: $m}}'
