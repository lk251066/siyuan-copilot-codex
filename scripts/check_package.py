"""Check the actual distribution with the same rules on Linux and Windows."""
from pathlib import Path
from zipfile import ZipFile

with ZipFile("package.zip") as archive:
    bad = archive.testzip()
    if bad is not None:
        raise ValueError(f"Corrupt ZIP member: {bad}")
    if archive.read("plugin.json") != Path("plugin.json").read_bytes():
        raise ValueError("Packaged manifest differs from plugin.json")
    if not archive.read("index.js") or not archive.read("index.css"):
        raise ValueError("Missing or empty plugin assets")
