"""Check the actual distribution with the same rules on Linux and Windows."""
import json
from pathlib import Path
from zipfile import ZipFile

with ZipFile("package.zip") as archive:
    bad = archive.testzip()
    if bad is not None:
        raise ValueError(f"Corrupt ZIP member: {bad}")
    if archive.read("plugin.json") != Path("plugin.json").read_bytes():
        raise ValueError("Packaged manifest differs from plugin.json")
    manifest = json.loads(archive.read("plugin.json"))
    for filename in ("package.json", "package-lock.json"):
        if json.loads(Path(filename).read_text(encoding="utf-8"))["version"] != manifest["version"]:
            raise ValueError(f"Version differs between plugin.json and {filename}")
    for asset in ("mcp/siyuan-mcp/index.cjs", "README.md", "README_en_US.md"):
        if archive.read(asset) != Path(asset).read_bytes():
            raise ValueError(f"Stale or missing asset: {asset}")
    if not archive.read("index.js") or not archive.read("index.css"):
        raise ValueError("Missing or empty plugin assets")
