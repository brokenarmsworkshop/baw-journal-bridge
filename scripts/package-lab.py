"""Package the tracked laboratory extension from an exact Git commit."""
import argparse
import hashlib
import io
import json
from pathlib import Path
import re
import subprocess
import tarfile
import zipfile


def git(*args):
    return subprocess.check_output(["git", *args], cwd=Path(__file__).resolve().parents[1])


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("sha", help="Full 40-character commit SHA")
parser.add_argument("output", type=Path)
args = parser.parse_args()
if not re.fullmatch(r"[a-f0-9]{40}", args.sha):
    parser.error("Provide the full lowercase commit SHA")
if git("rev-parse", "--verify", f"{args.sha}^{{commit}}").decode().strip() != args.sha:
    parser.error("The SHA must identify a commit")

archive = git("archive", "--format=tar", args.sha, "extension")
with tarfile.open(fileobj=io.BytesIO(archive)) as source:
    files = {}
    for member in source:
        if member.isdir():
            continue
        if not member.isfile() or not member.name.startswith("extension/"):
            raise ValueError(f"Unexpected archive member: {member.name}")
        files[member.name.removeprefix("extension/")] = source.extractfile(member).read()

manifest = json.loads(files["manifest.json"])
gecko = manifest["browser_specific_settings"]["gecko"]
if not gecko["id"].startswith("lab-") or not re.fullmatch(r"\d+\.\d+\.\d+", manifest["version"]):
    raise ValueError("Commit must contain a laboratory manifest")

args.output.mkdir(parents=True, exist_ok=True)
path = args.output / f"BAW-Journal-Bridge-{manifest['version']}-laboratoire-{args.sha[:12]}.zip"
with zipfile.ZipFile(path, "w") as package:
    package.comment = f"Source commit {args.sha}".encode("ascii")
    for name, data in sorted(files.items()):
        member = zipfile.ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))
        member.create_system = 3
        member.external_attr = 0o100644 << 16
        package.writestr(member, data)

digest = hashlib.sha256(path.read_bytes()).hexdigest()
(path.with_suffix(".zip.sha256")).write_bytes(f"{digest}  {path.name}\n".encode("ascii"))
print(f"{digest}  {path.name}")
