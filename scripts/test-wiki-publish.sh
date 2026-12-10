#!/usr/bin/env bash
set -euo pipefail


root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
publisher="$root/scripts/publish-wiki.sh"
checker="$root/scripts/check-wiki.py"
workflow="$root/.github/workflows/publish-wiki.yml"
guidance="$root/CLAUDE.md"

fail() {
  printf 'wiki publish test: %s\n' "$1" >&2
  exit 1
}

[[ -x "$publisher" ]] || fail "publisher is missing or not executable"
[[ -x "$checker" ]] || fail "checker is missing or not executable"
[[ -f "$workflow" ]] || fail "workflow is missing"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
source_dir="$tmp/source"
wiki_repo="$tmp/wiki"
mkdir -p "$source_dir"
git init -q -b master "$wiki_repo"
git -C "$wiki_repo" config user.name test
git -C "$wiki_repo" config user.email test@example.invalid
printf '# stale\n' > "$wiki_repo/Stale.md"
printf '# old\n' > "$wiki_repo/Keep.md"
git -C "$wiki_repo" add --all
git -C "$wiki_repo" commit -q -m seed

printf '# home\n' > "$source_dir/Home.md"
printf '# 首页\n' > "$source_dir/Home-zh-CN.md"
printf '# current\n' > "$source_dir/Keep.md"
printf '<details open>\n</details>\n' > "$source_dir/_Sidebar.md"
printf 'not a wiki page\n' > "$source_dir/ignored.txt"

first_output="$tmp/first-output"
GITHUB_OUTPUT="$first_output" "$publisher" "$source_dir" "$wiki_repo" 0123456789abcdef
[[ "$(<"$first_output")" == "changed=true" ]] || fail "changed publish did not request a push"
[[ -d "$wiki_repo/.git" ]] || fail "publisher removed Git metadata"
[[ "$(git -C "$wiki_repo" branch --show-current)" == "master" ]] || fail "publisher changed branch"
[[ -f "$wiki_repo/Home.md" ]] || fail "publisher omitted a new page"
[[ -f "$wiki_repo/Home-zh-CN.md" ]] || fail "publisher omitted the Chinese page"
cmp -s "$source_dir/_Sidebar.md" "$wiki_repo/_Sidebar.md" || fail "publisher did not copy _Sidebar.md"
[[ "$(<"$wiki_repo/Keep.md")" == "# current" ]] || fail "publisher did not update a page"
[[ ! -e "$wiki_repo/Stale.md" ]] || fail "publisher retained a deleted page"
[[ ! -e "$wiki_repo/ignored.txt" ]] || fail "publisher copied a non-Markdown file"
[[ "$(git -C "$wiki_repo" rev-list --count HEAD)" == "2" ]] || fail "first publish did not create one commit"
[[ "$(git -C "$wiki_repo" log -1 --pretty=%s)" == "Publish wiki from 0123456" ]] || fail "commit does not identify source SHA"

no_change_output="$tmp/no-change-output"
GITHUB_OUTPUT="$no_change_output" "$publisher" "$source_dir" "$wiki_repo" 0123456789abcdef
[[ "$(<"$no_change_output")" == "changed=false" ]] || fail "unchanged publish requested a push"
[[ "$(git -C "$wiki_repo" rev-list --count HEAD)" == "2" ]] || fail "unchanged publish created a commit"

rm "$source_dir/Keep.md"
printf '# renamed\n' > "$source_dir/Renamed.md"
"$publisher" "$source_dir" "$wiki_repo" fedcba9876543210
[[ ! -e "$wiki_repo/Keep.md" ]] || fail "rename retained the old page"
[[ -f "$wiki_repo/Renamed.md" ]] || fail "rename omitted the new page"
[[ "$(git -C "$wiki_repo" rev-list --count HEAD)" == "3" ]] || fail "rename did not create one commit"

for required in \
  'branches: [master]' \
  'workflow_dispatch:' \
  'group: publish-wiki' \
  'cancel-in-progress: false' \
  "if: github.ref == 'refs/heads/master'" \
  'contents: write' \
  'secrets.GITHUB_TOKEN' \
  "x-access-token:\${GH_TOKEN}" \
  'scripts/publish-wiki.sh' \
  "if: steps.mirror.outputs.changed == 'true'" \
  'HEAD:master'; do
  grep -Fq -- "$required" "$workflow" || fail "workflow is missing: $required"
done

if grep -Eq '^[[:space:]]*paths(-ignore)?:' "$workflow"; then
  fail "workflow filters master pushes instead of publishing after every merge"
fi

grep -Fq 'scripts/check-wiki.py' "$workflow" || fail "workflow publishes without validating the wiki"
[[ ! -e "$root/docs" ]] || fail "docs/ must not exist; wiki/ is the only documentation folder"

grep -Fq 'only source of truth' "$guidance" || fail "guidance no longer makes wiki/ canonical"
grep -Fq 'Never edit the GitHub wiki directly' "$guidance" || fail "guidance permits divergent browser edits"
grep -Fq 'overwritten on the next publish' "$guidance" || fail "guidance omits one-way mirror behavior"
grep -Fq 'Load only the English files for routine agent context' "$guidance" || fail "guidance must require English-only context"
grep -Fq '<Page>-zh-CN.md' "$guidance" || fail "guidance must name separate Chinese files"
python3 - "$guidance" <<'PY2'
from pathlib import Path
import sys

guidance = Path(sys.argv[1]).read_text(encoding="utf-8")
read_first = guidance.split("## Read first", 1)[1].split("**Canonical", 1)[0]
assert "-zh-CN.md" not in read_first, "routine context must reference English pages only"
PY2

# Exercise the checker in throwaway Git repositories so every mutation is a
# tracked wiki source change and cannot affect the real documentation tree.
checker_fixture="$tmp/checker-fixture"
mkdir -p "$checker_fixture/scripts" "$checker_fixture/wiki"
cp "$checker" "$checker_fixture/scripts/check-wiki.py"
cp "$root/wiki/"*.md "$checker_fixture/wiki/"
git -C "$checker_fixture" init -q -b master
git -C "$checker_fixture" add scripts wiki
git -C "$checker_fixture" config user.name test
git -C "$checker_fixture" config user.email test@example.invalid
git -C "$checker_fixture" commit -q -m fixture

assert_checker_rejects() {
  local name="$1"
  local expected="$2"
  local fixture="$tmp/$name"
  shift 2

  cp -R "$checker_fixture" "$fixture"
  "$@" "$fixture"
  git -C "$fixture" add wiki
  if (cd "$fixture" && python3 scripts/check-wiki.py >output 2>&1); then
    fail "checker accepted $name mutation"
  fi
  grep -Fq -- "$expected" "$fixture/output" || {
    printf 'wiki publish test: checker output for %s:\n' "$name" >&2
    cat "$fixture/output" >&2
    fail "checker rejected $name without the expected diagnostic: $expected"
  }
}

replace_fixture_text() {
  local fixture="$1" page="$2" old="$3" new="$4"
  python3 - "$fixture/wiki/$page.md" "$old" "$new" <<'PY2'
from pathlib import Path
import sys

path = Path(sys.argv[1])
text = path.read_text(encoding="utf-8")
assert sys.argv[2] in text, (path, sys.argv[2])
path.write_text(text.replace(sys.argv[2], sys.argv[3]), encoding="utf-8")
PY2
}

mutate_mixed_language() {
  # Preserve heading parity so only the legacy-marker rule can reject the mutation.
  printf '\n## English\n\n## 中文\n' >> "$1/wiki/Installation.md"
  printf '\n## English\n\n## 中文\n' >> "$1/wiki/Installation-zh-CN.md"
}

mutate_missing_chinese_page() {
  rm "$1/wiki/Installation-zh-CN.md"
}

mutate_missing_english_page() {
  rm "$1/wiki/Installation.md"
}

mutate_heading_mismatch() {
  replace_fixture_text "$1" Installation '## Prerequisites' '### Prerequisites'
}

mutate_nested_page() {
  mkdir -p "$1/wiki/nested"
  printf '# Nested\n' > "$1/wiki/nested/Page.md"
}

mutate_missing_switch() {
  replace_fixture_text "$1" Installation '[简体中文](Installation-zh-CN)' '简体中文'
}

mutate_missing_chinese_switch() {
  replace_fixture_text "$1" Installation-zh-CN '[English](Installation)' 'English'
}

mutate_cross_language_link() {
  replace_fixture_text "$1" Installation-zh-CN '](Customization-zh-CN)' '](Customization)'
}

mutate_english_cross_language_link() {
  replace_fixture_text "$1" Installation '](Customization)' '](Customization-zh-CN)'
}

mutate_md_link() {
  replace_fixture_text "$1" Installation '](Customization)' '](Customization.md)'
}

mutate_unknown_link() {
  replace_fixture_text "$1" Installation '](Customization)' '](Missing-Page)'
}

mutate_missing_home_english_link() {
  replace_fixture_text "$1" Home '](Customization)' '](Installation)'
}

mutate_missing_home_chinese_link() {
  replace_fixture_text "$1" Home-zh-CN '](Customization-zh-CN)' '](Installation-zh-CN)'
}

mutate_missing_sidebar() {
  rm "$1/wiki/_Sidebar.md"
}

mutate_sidebar_missing_page() {
  replace_fixture_text "$1" _Sidebar '- [FAQ](FAQ)' ''
}

mutate_sidebar_cross_language() {
  replace_fixture_text "$1" _Sidebar '](FAQ-zh-CN)' '](FAQ)'
}

mutate_sidebar_one_block() {
  python3 - "$1/wiki/_Sidebar.md" <<'PY2'
from pathlib import Path
import sys
path = Path(sys.argv[1])
text = path.read_text(encoding="utf-8")
path.write_text(text[: text.index("<details>\n<summary><b>简体中文")], encoding="utf-8")
PY2
}

mutate_sidebar_unknown_link() {
  replace_fixture_text "$1" _Sidebar '](FAQ)' '](Missing-Page)'
}

mutate_sidebar_unclosed_block() {
  printf '\n<details>\n' >> "$1/wiki/_Sidebar.md"
}

mutate_sidebar_counterpart() {
  cp "$1/wiki/_Sidebar.md" "$1/wiki/_Sidebar-zh-CN.md"
}

mutate_home_links_sidebar() {
  printf '\n[Sidebar](_Sidebar)\n' >> "$1/wiki/Home.md"
}

(
  cd "$checker_fixture"
  python3 scripts/check-wiki.py
) || fail "checker rejected the repository wiki"

assert_checker_rejects mixed-language 'wiki/Installation.md: legacy language marker' mutate_mixed_language
assert_checker_rejects missing-chinese-page 'wiki/Installation.md: missing language counterpart: Installation-zh-CN' mutate_missing_chinese_page
assert_checker_rejects missing-english-page 'wiki/Installation-zh-CN.md: missing language counterpart: Installation' mutate_missing_english_page
assert_checker_rejects heading-mismatch 'heading-depth sequences differ' mutate_heading_mismatch
assert_checker_rejects nested-page 'wiki/nested/Page.md:' mutate_nested_page
assert_checker_rejects missing-switch 'missing language-switch link' mutate_missing_switch
assert_checker_rejects missing-chinese-switch 'missing language-switch link' mutate_missing_chinese_switch
assert_checker_rejects cross-language-link 'cross-page link must stay in the same language' mutate_cross_language_link
assert_checker_rejects english-cross-language-link 'cross-page link must stay in the same language' mutate_english_cross_language_link
assert_checker_rejects md-link 'cross-page link must omit .md' mutate_md_link
assert_checker_rejects unknown-link 'cross-page link target does not exist: Missing-Page' mutate_unknown_link
assert_checker_rejects missing-home-english-link 'wiki/Home.md: missing link to Customization' mutate_missing_home_english_link
assert_checker_rejects missing-home-chinese-link 'wiki/Home-zh-CN.md: missing link to Customization-zh-CN' mutate_missing_home_chinese_link

assert_checker_rejects missing-sidebar 'wiki/_Sidebar.md: required sidebar is missing' mutate_missing_sidebar
assert_checker_rejects sidebar-missing-page 'wiki/_Sidebar.md: English block is missing a link to FAQ' mutate_sidebar_missing_page
assert_checker_rejects sidebar-cross-language 'wiki/_Sidebar.md: 简体中文 block' mutate_sidebar_cross_language
assert_checker_rejects sidebar-one-block 'wiki/_Sidebar.md: expected an English and a 简体中文 <details> block' mutate_sidebar_one_block
assert_checker_rejects sidebar-unknown-link 'wiki/_Sidebar.md:10: cross-page link target does not exist: Missing-Page' mutate_sidebar_unknown_link
assert_checker_rejects sidebar-unclosed-block 'wiki/_Sidebar.md: expected an English and a 简体中文 <details> block' mutate_sidebar_unclosed_block
assert_checker_rejects sidebar-counterpart 'wiki/_Sidebar-zh-CN.md: the sidebar has no language counterpart' mutate_sidebar_counterpart
assert_checker_rejects home-links-sidebar 'cross-page link target does not exist: _Sidebar' mutate_home_links_sidebar

printf 'wiki publish test passed\n'
