"""Build the Pages site and a portable copy of One More Turn with Python 3."""
import base64
import json
import re
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parent
SITE = ROOT / "site"
PAGES = ROOT / "_site"
DIST = ROOT / "dist"
LIMIT = 25_000_000
MAXIMA = [25, 25, 20, 15, 5, 5, 5]
TYPES = {".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2"}


def read(path):
    return path.read_text(encoding="utf-8")


def encode(data):
    return base64.b64encode(data).decode("ascii")


def asset(name):
    path = SITE / name
    return f"data:{TYPES[path.suffix]};base64,{encode(path.read_bytes())}"


def build():
    games = json.loads(read(ROOT / "lineup.json"))
    results = json.loads(read(ROOT / "results.json"))
    evidence = json.loads(read(ROOT / "evidence.json"))
    teams = {g["team"] for g in games}
    if len(games) != 5 or len(teams) != 5 or teams != results.keys() or teams != evidence.keys():
        raise ValueError("Expected the same five teams in lineup, results and evidence")

    files = {"Start here.txt": (ROOT / "OFFLINE.txt").read_bytes()}
    for name in ["NOTICE.md", "LICENSE", "site/art/jersey.txt", "site/art/dm-sans-LICENSE.txt"]:
        files[name] = (ROOT / name).read_bytes()

    for game in games:
        team = game["team"]
        if not re.fullmatch(r"[A-Za-z]+", team):
            raise ValueError(f"Unexpected team name: {team}")
        result = results[team]
        score = result["score"]
        if len(score) != 7 or not all(0 <= v <= cap for v, cap in zip(score, MAXIMA)):
            raise ValueError(f"{team}: invalid score")
        if score[1:3] != [sum(result["depth"]), sum(result["engagement"])]:
            raise ValueError(f"{team}: inconsistent score breakdown")

        name = f"games/{team}/index.html"
        entry = (ROOT / name).read_bytes()
        if not 0 < len(entry) <= LIMIT or b"<!doctype html>" not in entry.lower():
            raise ValueError(f"{team}: invalid HTML entry or over budget")
        for notice in ["LICENSE", "NOTICE.md"]:
            if files[notice].strip() not in entry:
                raise ValueError(f"{team}: missing {notice}")
        files[name] = entry
        guide = [game["name"] + " by Team " + team, game["promise"], game["first"],
                 game["keys"], "Hint: " + game["hint"]]
        files[f"games/{team}/How to play.txt"] = ("\n\n".join(guide) + "\n").encode()
        game.update(result, evidence=evidence[team], art=asset(f"art/{team}.webp"), file=encode(entry))
        print(f"{team}: {len(entry):,} bytes")

    licenses = [[name, files[path].decode()] for name, path in [
        ("Code license and exclusions", "NOTICE.md"), ("MIT License", "LICENSE"),
        ("Jersey 10", "site/art/jersey.txt"), ("DM Sans", "site/art/dm-sans-LICENSE.txt")]]
    data = f"const games={json.dumps(games)}, licenses={json.dumps(licenses)};"
    markup = read(SITE / "index.html")
    markup = markup.replace('<link rel="stylesheet" href="style.css">',
                            "<style>" + read(SITE / "style.css") + "</style>")
    markup = re.sub(r"art/[\w-]+\.(?:svg|webp|woff2)", lambda m: asset(m[0]), markup)
    markup = markup.replace('<script src="data.js"></script>',
                            "<script>" + data.replace("</", r"<\/") + "</script>")
    markup = markup.replace('<script src="app.js"></script>',
                            "<script>" + read(SITE / "app.js") + "</script>")
    if "<script src=" in markup or "const games=" not in markup:
        raise ValueError("The arcade template did not bundle correctly")
    files["index.html"] = markup.encode()

    # Stage only the finished arcade, game files and notices for Pages.
    for name, content in files.items():
        path = PAGES / name
        path.parent.mkdir(exist_ok=True, parents=True)
        path.write_bytes(content)

    DIST.mkdir(exist_ok=True)
    (DIST / "One-More-Turn.html").write_bytes(files["index.html"])
    with ZipFile(DIST / "One-More-Turn.zip", "w") as archive:
        for name in sorted(files):
            item = ZipInfo("One-More-Turn/" + name)
            item.create_system = 3
            item.external_attr = 0o100644 << 16
            archive.writestr(item, files[name], compress_type=ZIP_DEFLATED)
    print("Ready in _site/ and dist/")


if __name__ == "__main__":
    build()
