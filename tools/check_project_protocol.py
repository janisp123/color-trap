from pathlib import Path
import json

root = Path(__file__).resolve().parents[1]
for path in ("README.md", "AGENTS.md", "docs/TD_LIST.md", "docs/WORK_CHECKPOINT.md", "docs/AGENT_PROTOCOL.md", "docs/DELIVERY_POLICY.md", "docs/NEW_PROJECT_SETUP.md", ".github/pull_request_template.md"):
    assert (root / path).is_file(), f"Missing {path}"
spec = json.loads((root / "docs/github-rulesets/public-project.json").read_text())
assert spec["enforcement"] == "active" and not spec["bypass_actors"]
rules = {rule["type"]: rule.get("parameters", {}) for rule in spec["rules"]}
assert {"deletion", "non_fast_forward", "pull_request"} <= rules.keys()
assert {"context": "protocol", "integration_id": 15368} in rules["required_status_checks"]["required_status_checks"]
print("PASS: Public project starter baseline")
