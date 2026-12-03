import gzip
import hmac
import json
import os
import subprocess
import sys
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import HTTPRedirectHandler, Request, build_opener


ENDPOINT = "https://scarlet-mansion-ballot-api.lxrdemail.chatgpt.site/sync"
CERTIFICATE = Path(__file__).with_name("recipient.pem")


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, request, response, code, message, headers, location):
        return None


def export(token):
    opener = build_opener(NoRedirect())
    cursor = 0
    ballots = []
    while True:
        url = f"{ENDPOINT}?{urlencode({'after': cursor})}"
        request = Request(url, headers={"Authorization": f"Bearer {token}"})
        with opener.open(request, timeout=15) as response:
            batch = json.load(response)["ballots"]
        if len(batch) > 250:
            raise ValueError("Unexpected ballot batch size")
        for ballot in batch:
            if ballot["sequence"] <= cursor:
                raise ValueError("Ballot export sequence did not advance")
            cursor = ballot["sequence"]
            ballots.append({key: ballot[key] for key in ("sequence", "round_id", "work_id", "voted_at")})
        if len(batch) < 250:
            return ballots


def main():
    directory = Path(sys.argv[1])
    token = os.environ["POLL_SYNC_TOKEN"]
    ballots = export(token)
    snapshot = gzip.compress(json.dumps({"ballots": ballots}, separators=(",", ":")).encode(), mtime=0)
    tag = hmac.digest(token.encode(), CERTIFICATE.read_bytes() + snapshot, "sha256").hex()
    tag_path = directory / "snapshot.tag"
    snapshot_path = directory / "snapshot.cms"
    if tag_path.is_file() and snapshot_path.is_file() and tag_path.read_text().strip() == tag:
        print("Encrypted ballot snapshot is current.")
        return
    if len(snapshot) > 15 * 1024 * 1024:
        raise ValueError("Compressed ballot snapshot exceeds the relay size limit")
    subprocess.run([
        "openssl", "cms", "-encrypt", "-binary", "-aes-256-gcm", "-outform", "DER",
        "-recip", str(CERTIFICATE), "-keyopt", "rsa_padding_mode:oaep",
        "-keyopt", "rsa_oaep_md:sha256", "-out", str(snapshot_path),
    ], input=snapshot, check=True)
    tag_path.write_text(tag + "\n", encoding="ascii")
    print("Encrypted ballot snapshot prepared.")


if __name__ == "__main__":
    main()
