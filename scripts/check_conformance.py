# /// script
# dependencies = ["pyyaml", "jsonschema"]
# ///
"""Validate scenarios and check that every spec requirement is covered."""
import json
import re
import sys
from pathlib import Path

import yaml
from jsonschema import Draft202012Validator

root = Path(__file__).parent.parent
spec = (root / "spec/nice.md").read_text()
requirements = set(re.findall(r"^\*\*(NICE-[A-Z]+-\d{3})\*\*", spec, re.M))
untestable = set(yaml.safe_load((root / "conformance/untestable.yaml").read_text()))
validator = Draft202012Validator(json.loads((root / "conformance/scenario.schema.json").read_text()))

errors = []
covered = set()
ids = set()
for path in sorted((root / "conformance/scenarios").glob("*.yaml")):
    scenario = yaml.safe_load(path.read_text())
    errors += [f"{path.name}: {e.message}" for e in validator.iter_errors(scenario)]
    if scenario.get("id") != path.stem:
        errors.append(f"{path.name}: id does not match file name")
    if scenario.get("id") in ids:
        errors.append(f"{path.name}: duplicate id")
    ids.add(scenario.get("id"))
    covers = set(scenario.get("covers", []))
    errors += [f"{path.name}: covers unknown requirement {r}" for r in sorted(covers - requirements)]
    errors += [f"{path.name}: covers {r}, which is listed as untestable" for r in sorted(covers & untestable)]
    covered |= covers

errors += [f"untestable.yaml: unknown requirement {r}" for r in sorted(untestable - requirements)]
errors += [f"{r}: no scenario covers it" for r in sorted(requirements - covered - untestable)]
errors += [f"{r}: cites no ADR" for r in sorted(requirements) if not re.search(rf"\*\*{r}\*\* \(ADR-\d{{4}}\)", spec)]

print("\n".join(errors) or f"{len(ids)} scenarios, {len(requirements)} requirements, {len(untestable)} untestable, all covered")
sys.exit(1 if errors else 0)
