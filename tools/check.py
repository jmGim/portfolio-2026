#!/usr/bin/env python3
"""Static portfolio integrity & style check (zero external dependencies)."""
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parent.parent
errors: list[str] = []


def read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def check_html_links() -> None:
    html_files = [ROOT / "index.html", ROOT / "blog.html"]
    if (ROOT / "resume.html").exists():
        html_files.append(ROOT / "resume.html")
    html_files.extend(sorted((ROOT / "posts").glob("*.html")))

    skip_prefix = ("http://", "https://", "mailto:", "tel:", "#", "javascript:", "data:", "${", "'")
    for hf in html_files:
        text = read_text(hf)
        rel = hf.relative_to(ROOT)
        for attr_val in re.findall(r'(?:src|href)="([^"]+)"', text):
            if attr_val.startswith(skip_prefix) or "+ " in attr_val:
                continue
            clean = attr_val.split("#", 1)[0].split("?", 1)[0].strip()
            if not clean:
                continue
            if not (hf.parent / clean).exists():
                errors.append(f"[MISSING REF] {rel}: {attr_val}")


def check_project_parity() -> set[str]:
    idx = read_text(ROOT / "index.html")
    pen = read_text(ROOT / "projects-en.js")

    ignore = {"all", "bsp", "driver", "firmware", "userspace", "kernel", "boot", "hw", "snapshot"}
    ko_keys = [k for k in re.findall(r"(?m)^\s{6}([a-z0-9]+):\s*\{", idx) if k not in ignore]
    en_keys = re.findall(r"(?m)^\s{2}([a-z0-9]+):\s*\{", pen)

    if set(ko_keys) != set(en_keys):
        errors.append(f"[KEY MISMATCH] KO-only={sorted(set(ko_keys)-set(en_keys))}, EN-only={sorted(set(en_keys)-set(ko_keys))}")

    ko_snaps = len(re.findall(r'"?snapshot"?\s*:\s*\{', idx))
    en_snaps = len(re.findall(r'"?snapshot"?\s*:\s*\{', pen))
    if ko_snaps != len(ko_keys) or en_snaps != len(en_keys):
        errors.append(f"[SNAPSHOT COUNT] ko_snaps={ko_snaps}/{len(ko_keys)}, en_snaps={en_snaps}/{len(en_keys)}")

    ko_dec = len(re.findall(r'"?decisions"?\s*:\s*\[', idx))
    en_dec = len(re.findall(r'"?decisions"?\s*:\s*\[', pen))
    if ko_dec != en_dec:
        errors.append(f"[DECISIONS PARITY] index.html={ko_dec}, projects-en.js={en_dec}")

    # Check profile-config.js post links and project keys
    cfg = read_text(ROOT / "profile-config.js")
    for link in sorted(set(re.findall(r"'(posts/[^']+)'", idx + "\n" + cfg))):
        if not (ROOT / link).exists():
            errors.append(f"[MISSING JS POST] {link}")

    for arr in re.findall(r"order:\s*\[([^\]]+)\]", cfg):
        for k in re.findall(r"'([a-z0-9]+)'", arr):
            if k not in ko_keys:
                errors.append(f"[PROFILE CONFIG] unknown project key '{k}'")

    # Check getElementById targets in index.html
    for dom_id in sorted(set(re.findall(r"getElementById\('([^']+)'\)", idx))):
        if f'id="{dom_id}"' not in idx:
            errors.append(f"[MISSING DOM ID] index.html: #{dom_id}")

    return set(ko_keys)


def check_post_backlinks(valid_keys: set[str]) -> None:
    for pf in sorted((ROOT / "posts").glob("*.html")):
        text = read_text(pf)
        m = re.search(r"\.\./index\.html\?project=([a-z0-9]+)", text)
        if not m:
            errors.append(f"[MISSING BACKLINK] posts/{pf.name}: no ../index.html?project=<key>")
        elif m.group(1) not in valid_keys:
            errors.append(f"[INVALID BACKLINK] posts/{pf.name}: unknown project key '{m.group(1)}'")


def check_blog_series() -> None:
    blog = read_text(ROOT / "blog.html")
    post_ids = {int(x) for x in re.findall(r"(?:\{|\s)id:\s*(\d+)\s*,", blog)}
    for group in re.findall(r"ids:\s*\[([0-9,\s]+)\]", blog):
        for raw_id in group.split(","):
            pid = int(raw_id.strip())
            if pid not in post_ids:
                errors.append(f"[MISSING SERIES POST ID] blog.html: id={pid}")


def check_forbidden_and_style() -> None:
    forbidden = re.compile(
        r"eyetune|eye_tune|tuning_console|6476-1843|Jimbal_IMU_STM32F411|운전면허|태권도|컴퓨터활용능력",
        re.IGNORECASE,
    )
    scan_files = [
        ROOT / "index.html",
        ROOT / "blog.html",
        ROOT / "profile-config.js",
        ROOT / "projects-en.js",
        ROOT / "i18n-projects.js",
        ROOT / "site-common.js",
        ROOT / "site-common.css",
    ]
    if (ROOT / "resume.html").exists():
        scan_files.append(ROOT / "resume.html")
    scan_files.extend(sorted((ROOT / "posts").glob("*.html")))

    for sf in scan_files:
        text = read_text(sf)
        for m in forbidden.finditer(text):
            line = text[: m.start()].count("\n") + 1
            errors.append(f"[FORBIDDEN] {sf.relative_to(ROOT)}:{line}: '{m.group(0)}'")

    # Check polite endings in index.html prose (strip HTML comments)
    idx_clean = re.sub(r"<!--[\s\S]*?-->", "", read_text(ROOT / "index.html"))
    polite = re.findall(r"[가-힣]+(?:합니다|했습니다|입니다|됩니다|습니다)\.", idx_clean)
    if polite:
        errors.append(f"[STYLE] index.html polite endings found: {polite[:5]}")


def main() -> int:
    check_html_links()
    keys = check_project_parity()
    check_post_backlinks(keys)
    check_blog_series()
    check_forbidden_and_style()

    if errors:
        print(f"FAILED ({len(errors)} issue(s)):")
        for err in errors:
            print("  -", err)
        return 1
    print(f"OK: {len(keys)} projects, all links, backlinks, series, and style checks passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
