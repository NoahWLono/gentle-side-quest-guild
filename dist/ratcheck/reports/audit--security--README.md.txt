# Dependency and workflow audit

The December 11, 2026 audit scanned 35 Python requirements manifests and three GitHub Actions workflows. The read-only advisory lookup submitted five exact PyPI package/version pairs and five action commit SHAs. OSV returned 98 advisory IDs for Pillow 12.1.1 and 62 for Pillow 12.3.0. The two lists overlap. An ID count can include database aliases for the same underlying defect. Both pins occur in the upstream figure build requirements. RatCheck’s scheduled evidence collection and default baseline reproduction use the NumPy-only runtime manifest. The separate security-audit job installs its own pinned PyYAML wheel. [Dated report](osv-2026-12-11.json) · [Runtime dependencies](../../ops/requirements.txt)

The static checks found full SHA references for the workflows’ top-level actions, explicit permission maps, scoped publication writes and disabled checkout credential persistence. OSV returned no known entries for the other queried versions and commits at the time of the check. The review covers the listed inputs. Operating-system packages, browser binaries, transitively installed packages and actions referenced internally by other actions need separate auditing. The report includes input and OSV request/response checksums. Advisory records can be inspected using their IDs at [OSV](https://osv.dev/).

## Optional hosted scheduler and deployment

The expanded audit covers the three repository workflows and the proposed hosted collector template. Supplying a host checkout adds a fifth workflow. The auditor reads the Pages workflow from the host's committed HEAD, applies the proposed patch in a temporary Git repository, inspects the result, and records the source revision and file hashes.

On December 11, 2026 the patch applied to host commit `989670393a7bf8e2ca92cb3d1e0bb9dacd86b000`. All five workflows passed the static checks. The live OSV query covered 35 requirements files, five package/version pairs and eight distinct action revisions. It returned the same 98 and 62 advisory IDs for the two upstream Pillow pins and no entries for the eight action revisions. The host's proposed verification job is limited to main and has read access to contents and Pages. The deployment job receives its Pages and identity-token grants after verification. The hosted scheduler's release job can publish data, and its refresh job can dispatch the existing Pages workflow. The operational test exercised a temporary copy. Remote installation and scheduled-run verification require separate host authorization. [Proposed configuration audit](osv-host-proposal-2026-12-11.json)

To reproduce the check on Linux x86-64 using Python 3.12:

```sh
python3.12 -m venv .venv-security
.venv-security/bin/pip install --only-binary=:all: --require-hashes -r ops/security/requirements.txt
.venv-security/bin/python -m unittest discover -s ops/tests -p test_security_audit.py
.venv-security/bin/python ops/security-audit.py --offline --out /tmp/ratcheck-workflow-check.json
.venv-security/bin/python ops/security-audit.py --out /tmp/ratcheck-security-audit.json
```

To include a proposed host deployment, add `--host-checkout /path/to/gentle-side-quest-guild` to either audit invocation. To reproduce the dated proposal check, use the host revision recorded in its report.

The dedicated workflow repeats the check weekly and on the first day of each calendar quarter. It uploads the report even when findings cause the job to fail. Exit code 1 flags a manifest, permission, action-pin or advisory finding and exit code 2 flags incomplete OSV coverage. Recorded historical figure requirements are preserved for provenance. Any change to how those figures are reproduced should use a separately reviewed build, test it against the baseline and document the differences. [Workflow](../../.github/workflows/security-audit.yml)
