"""Stamp a public start page from the exact checked-out Git commit."""
from datetime import datetime
from pathlib import Path
import re
import subprocess
import sys
from zoneinfo import ZoneInfo

LABEL = b"<!-- public-build-label -->Unstamped preview<!-- /public-build-label -->"
REVISION = b"<!-- public-build-revision -->Not a published release<!-- /public-build-revision -->"


def stamp(html: bytes, revision: str, epoch: int, version: int = 1) -> bytes:
    if not re.fullmatch(r"[a-f0-9]{40}", revision) or not 1 <= version <= 999:
        raise ValueError("Invalid public build identity")
    if html.count(LABEL) != 1 or html.count(REVISION) != 1:
        raise ValueError("Expected exactly one unstamped build label and revision")
    moment = datetime.fromtimestamp(epoch, ZoneInfo("Europe/Riga"))
    label = f"public_v{version}_{moment:%d%m%Y_%H.%M}".encode("ascii")
    return html.replace(LABEL, label).replace(REVISION, revision.encode("ascii"))


if __name__ == "__main__":
    target = Path(sys.argv[1])
    expected = sys.argv[2]
    version = int(sys.argv[3]) if len(sys.argv) > 3 else 1
    actual, epoch = subprocess.check_output(
        ["git", "show", "-s", "--format=%H %ct", "HEAD"], text=True
    ).split()
    if expected != actual:
        raise SystemExit("Release identity does not match the checkout")
    target.write_bytes(stamp(target.read_bytes(), actual, int(epoch), version))
