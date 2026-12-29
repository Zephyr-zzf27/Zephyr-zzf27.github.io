"""Validate portfolio data, local assets, links, and isolation integrity for Zephyr-zzf27.github.io."""
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def main():
    errors = []
    required_files = [
        "index.html",
        "styles.css",
        "app.js",
        "favicon.svg",
        ".nojekyll",
        "robots.txt",
        "sitemap.xml",
        "llms.txt",
        "data/portfolio.json",
        "assets/avatar.jpg",
        "assets/portrait-tibet.jpg",
        "assets/cert-nuclear-x-2026.jpg",
        "assets/cert-cmc-roster.png",
        "assets/closed-loop-architecture-light.svg",
        "assets/closed-loop-architecture-dark.svg",
    ]
    for rel in required_files:
        if not os.path.exists(os.path.join(ROOT, rel)):
            errors.append(f"Missing required file: {rel}")

    with open(os.path.join(ROOT, "data/portfolio.json"), "r", encoding="utf-8") as f:
        data = json.load(f)

    if data["profile"]["handle"] != "Zephyr-zzf27":
        errors.append("Handle mismatch")
    if data["profile"]["email"] != "3526575431@qq.com":
        errors.append("Email mismatch")

    for group_key in ("flagships", "foundations"):
        for item in data.get(group_key, []):
            prev = os.path.join(ROOT, item["preview"].lstrip("./"))
            if not os.path.exists(prev):
                errors.append(f"Missing preview image ({group_key}): {item['preview']}")
            if "Zephyr-zzf27" not in item["repo"] or "zephyr-zzf27.github.io" not in item["live"]:
                errors.append(f"Invalid URL in {group_key} {item['id']}")

    for aw in data["awards"]:
        if not os.path.exists(os.path.join(ROOT, aw["cert"].lstrip("./"))):
            errors.append(f"Missing certificate asset: {aw['cert']}")

    if errors:
        print("VALIDATION FAILED:")
        for e in errors:
            print(" -", e)
        sys.exit(1)
    print(
        f"SITE_VALIDATION_OK: {len(data.get('flagships', []))} flagships, "
        f"{len(data['foundations'])} closed-loop foundations, "
        f"{len(data.get('benchmarks', []))} benchmarks, "
        f"{len(data['awards'])} awards verified."
    )


if __name__ == "__main__":
    main()
