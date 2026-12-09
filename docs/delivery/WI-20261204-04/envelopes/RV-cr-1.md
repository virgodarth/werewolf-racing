## Stage return: WI-20261204-04/RV attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261204-04-v2 · **Skill:** engineering:code-review (check_sprites) · **Date:** 2026-12-09T03:14:26Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| RV1-01 | S2-high | tools/art/check_sprites.py:52, :258-260 | 🔴 Misunderstood. Clause (j) requires that no spec file contains "Ultimate Deluxe", "official" or "chính thức", and the Brief names the spec files as the rig (`<id>.rig.svg`) and the anim file. `PROMPT_SUFFIXES = (".txt", ".json", ".md")` leaves out `.svg`, so the rig is never scanned. Probe: a set whose `V001.rig.svg` holds "official chính thức" gives `check_role(...).fails == []`. The self-test (TC-08, line 680) writes the banned word into `prompt.txt`, so it passes without proving the AC. No published rig holds a banned word today (grep of public/art/sprites/*.svg is empty), so nothing shipped is affected, but the gate does not hold. | Scan the spec files that provenance lists (`prov["prompts"][*].file`), or add `.svg` to `PROMPT_SUFFIXES`. In the self-test, write "chính thức" into a `V002.rig.svg` as TC-08 says, and assert a (j) failure from both `check_role` and `check_concepts`. | AC-FE-02 (j), TC-08 |
| RV1-02 | S3-medium | tools/art/check_sprites.py:237 | 🟡 Clause (a) "lossless" check is dead code. Pillow 13 does not put `compression` in `im.info` for WebP (checked: lossless and quality=80 files both give `{'loop', 'background'}`), so the default `"lossless"` always matches. A lossy `.webp` with a `.png` decoded from it passes (a). In two probes another clause, (d) colour under alpha 0, failed instead, so lossy art is caught by accident and under the wrong clause. | Read the VP8 chunk tag: `open(wp,'rb').read(16)[12:16]` must be `b'VP8L'`, or `b'VP8X'` with a `VP8L` chunk and no `VP8 ` or `ALPH` chunk. Add a self-test case that saves a lossy webp and expects (a). | AC-FE-02 (a) |
| RV1-03 | S3-medium | tools/art/check_sprites.py:278-283 | 🟡 Clause (i) requires the sha256 of each spec file, the rig and the anim file. The checker accepts any non-empty `prompts` list, so provenance that lists only the rig, or only a `prompt.txt`, passes. Published provenance does list both (`V001.rig.svg`, `V001.anim.json`), so nothing shipped is affected. A non-dict item in `prompts` crashes with AttributeError instead of failing (i). | For route `code`, require entries for `<id>.rig.svg` and `<id>.anim.json`. Fail (i) on a non-dict item. | AC-FE-02 (i), TC-07 |
| RV1-04 | S3-medium | tools/art/check_sprites.py:519-524 | 🟡 `--report` always returns 0, even when it is combined with `--gates`, `--public-guard` or `--totals`, so those failures are printed and then lost. It also returns 0 when a folder got no row (the non-roster and non-member folders at :484-489). The AC says `--report` exits 0 "when every folder has a row". | Return 0 under `--report` only for per-role clause failures. Return 1 if any folder has no row or any gate, guard or totals error was found. | AC-FE-02 (--report), AC-FE-06 |
| RV1-05 | S3-medium | tools/art/check_sprites.py:567-794 | 🟡 Missing tests that the Brief asks for. (1) TC-05: there is no case where a centroid at x = 49 passes (e), so the ±16 boundary is not pinned. (2) TC-13: there is no case where a sheet with one changed pixel exits 2; the sha256 guard at :113-115 is untested. (3) TC-06: `--totals` is never run over a root in which one role fails. The 25-of-195 case at :790 fails on the count, not on a failing role. | Add `expect` lines: an x = 49 cell passes (e); point `EXAMPLE` at a temp copy with one changed pixel, reset `_EXAMPLE_CACHE`, and expect `SystemExit(2)`; run `--totals` on a root that holds one broken role and check that N excludes it. | TC-05, TC-06, TC-13 |
| RV1-06 | S4-low | tools/art/check_sprites.py:8, :53, :585 | 🟢 The docstring cites `SB-WI-20261204-04-v1`, but the code builds v2 (16-row (k) and ±16). `ID_RE` is never used. `run(folder, **kw)` ignores `kw`. | Cite v2, delete `ID_RE`, and drop `**kw`. | AC-FE-02 |
| RV1-07 | S4-low | tools/art/check_sprites.py:495-499 | 🟢 With `--batch` and several roots, the membership check runs per root, so a role present in root A is reported missing for root B. Also, a ruled role whose failing set is still in staging fails the batch, although AC-FE-07 accepts a ruled role. | Collect present ids over all roots before the missing check. Skip the clause failures of ruled ids under `--batch`, or say in the README that ruled roles must have no folder. | AC-FE-07 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| docs/delivery/WI-20261204-04/review/cr1.diff | diff | reviewed; byte-identical to the untracked working-tree file tools/art/check_sprites.py |
| tools/art/check_sprites.py | code | reviewed, not changed |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| audit (copied from FE-12 envelope) | python3 <nextjs-principal-agent>/scripts/audit_project.py /Users/devvirgo/Workspace/primetech/werewolf-racing | 0 | 0 blocking, 0 should-fix (not re-run: FE code unchanged since the envelope) |
| diff matches disk | git diff --no-index /dev/null tools/art/check_sprites.py \| diff - review/cr1.diff | 0 | same |
| Pillow WebP info probe | .venv-art/bin/python: save lossless and lossy WebP, print `Image.open(...).info` | 0 | no `compression` key in either (RV1-02) |
| focused probe (j) and (a) | .venv-art/bin/python, scratch sets from `write_set` in the scratchpad (deleted afterwards): rig.svg with banned words; lossy webp with decoded png | 0 | rig: no failure (RV1-01); lossy: fails only (d), never (a) (RV1-02) |
| table and pin check | EXAMPLE_ROWS and EXAMPLE_SHA256 compared with the Brief's AC-FE-02 (k) | n/a | match; sheet is 1536x1024, so halves of 768 are correct |

### Acceptance criteria status
| AC | Status | Evidence |
|---|---|---|
| AC-FE-02 (b) (c) (d) (e) (f) (g) (h) (k) (l), --totals, --public-guard, --portraits, --concepts-only | met in code | read against the Brief; self-test cases present, except the gaps in RV1-05 |
| AC-FE-02 (a) | partly met | pixel identity checked; lossless is not checked (RV1-02) |
| AC-FE-02 (i) | partly met | rig and anim entries not required (RV1-03) |
| AC-FE-02 (j) | not met | rig `.svg` spec files never scanned (RV1-01) |
| AC-FE-02 --report | partly met | exit code masks other failures (RV1-04) |

### Assumptions
- The review prompt names branch feat/WI-20261204-04, but the checkout is `main` and tools/ is untracked. I reviewed the working tree, which matches cr1.diff byte for byte.
- The skill's reference files (review-dimensions.md, security-review.md) do not exist in the engineering:code-review skill folder (only SKILL.md), so I used the review dimensions in SKILL.md. No dependency changes, so version-awareness.md was not needed.
- No tier escalation: the diff stays inside tools/art/, which nothing in src/ imports (cr.impact.md). The tool only reads local files. Security: there is no network, no shell and no deserialization beyond `json`. Provenance `file` paths can point outside the folder, but they are only hashed and read, which is low risk for a tool run by hand.

### Open questions
- None. The banned word "official" also matches "unofficial" as a substring. That is literal to clause (j), so it is not a finding, but a concept that credits the roster as "unofficial" would fail.

### Handoff notes for next lane
- FE: fix RV1-01 (blocking), then RV1-02 to RV1-05, re-run `--self-test`, and re-run `public/art/sprites --gates --public-guard`, because the wider (j) scan now covers 195 published rigs.
