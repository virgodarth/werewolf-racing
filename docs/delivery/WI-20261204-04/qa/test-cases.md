# WI-20261204-04 test cases (QA Part 1, design only, nothing executed)

Brief SB-WI-20261204-04-v1. No browser or screen exists in this WI: every case is a CLI run of `tools/art/check_sprites.py` or `tools/art/pack_strips.py` (Brief section 5 QA row). Notation: PY = `.venv-art/bin/python`; CHK = `PY tools/art/check_sprites.py`; PACK = `PY tools/art/pack_strips.py`. "Fixture X" is a synthetic set built in a temp dir by the QA helper `e2e/fixtures/make_fixture.py` (written in Part 2, not by the FE lane), using Pillow only. Every fixture starts from a valid base set (4 strips, 1024x128, 8 cells, baseline row 119, centroid 64, provenance, concept) and breaks exactly one thing. Default role id in fixtures: `V001`.

Automation column: `spec` = drafted in `specs/art-tools.spec.ts` (runs the CLI with node `spawnSync`, asserts exit code and the `<role_id> <clause> <detail>` line); `manual:` = run by hand or by shell with a reason.

## A. Brief cases (IDs kept)

| TC | AC / story | Preconditions and data | Steps | Expected | Auto |
|---|---|---|---|---|---|
| TC-01 | AC-FE-01, 02, 03; Story 4.2 | `.venv-art` built from requirements.txt; fixture frames 8x4 anims | 1 `PY -c "from PIL import features; assert features.check('webp')"`. 2 PACK four anims into `V001/`. 3 add valid provenance. 4 CHK the root. 5 repeat with 6-frame idle strip | Step 1 and 4 exit 0; step 5 exit 1, line names V001 and clause (b). A 6-frame set cannot be made by PACK (it refuses), so the 6-frame strip is built by the fixture helper directly | spec |
| TC-02 | AC-FE-02; Story 4.2 (7-frame run) | Fixture run strip 896x128 | CHK | exit 1, `V001` and `(b)` | spec |
| TC-03 | AC-FE-02 (c) | Fixtures: opaque pixel row 121; pixel row 5; idle where no cell reaches row 119 | CHK each | each exit 1 naming (c) | spec |
| TC-04 | AC-FE-02 (d), AC-FE-03 | Frames with alpha 2, alpha 251, RGB!=0 under alpha 0 | 1 write uncleaned strip, CHK. 2 PACK the same frames, CHK | 1 exit 1 (d). 2 exit 0 for (d); packed pixels: alpha 2 becomes 0, 251 becomes 255, RGB 0 under alpha 0 | spec |
| TC-05 | AC-FE-02 (e)(f)(g) | Four fixtures: two identical run cells; run cell 5 repeats cell 1 silhouette (IoU >= 0.95); idle cell 15% taller than median; cell centroid x=90 | CHK each | fail (g), (g), (f), (e) respectively; each file names its clause, order is by fixture not by output | spec |
| TC-06 | AC-FE-02 (h), AC-FE-08 | Valid set, four WebP total 700 KB; a root of roles where one fails | 1 CHK. 2 `--totals` | 1 exit 0, (h) warning naming V001. 2 exit 1, N below 195 | spec (1), spec (2, small root) |
| TC-07 | AC-FE-02 (i) | Fixtures: no provenance.json; route code without disclosure; run sha256 differs from file | CHK each | each exit 1 naming (i) | spec |
| TC-08 | AC-FE-02 (j), AC-FE-04 | Concepts file: one concept "as in the official Ultimate Deluxe card"; a prompt file containing "chính thức" | `--concepts-only --ids` / `--batch` | exit 1 naming (j) for both roles | spec |
| TC-09 | AC-FE-05; Task 4.a | After T-FE-05..07 | Run the AC-FE-05 check commands: checker report exits 0; grep -c of the four ids in pilot-report.md equals 8; `ls` four boards; `git check-ignore -q` board; `git ls-files` shows no board or contact sheet | all as stated | manual: needs the real pilot output; run as shell in Part 2 |
| TC-10 | AC-FE-02 (l), AC-FE-06, AC-FE-07 | Fixture repo copy with batches.json and handoff.md | Scenario 1: batch 2 role folder in public, no gate 2: `--gates`. Then bad quote; date not later; role in no batch. Scenario 2: W090 failing in staging batch-2 `--batch 2`; then add to `placeholder_by_ruling` with a quote found in handoff.md | Each gate failure exit 1 naming (l) and the role; W090 exit 1 naming W090, then exit 0 once ruled | spec |
| TC-11 | AC-FE-08 | Batches 1 to 8 delivered (real) | `--totals` on `public/art/sprites` | N and M by id printed, N+M=195, total <= 124.8 MB, exit 0 | manual: depends on the real final delivery, end of WI. A synthetic version is TC-Q27, TC-Q28 |
| TC-12 | AC-FE-09; Story 4.3 | 600x840 card file for V001 | T-FE-10 processes it; CHK `--portraits` | 256x256 webp and png, identical pixels; source in `art/work/cards` byte-identical (sha256 before and after); exit 0 | manual: T-FE-10 has no command in the API sketch (see Gaps). The check half is TC-Q30 to Q34 |
| TC-13 | AC-FE-02 (k), AC-FE-07 | Example sheet (reference image); synthetic cells cut from the werewolf row | Shift 2 px; scale 80%; rotate hue 90 degrees; a distinct synthetic character; `--public-guard` on a strip holding the shifted frame | First three warn naming the werewolf row; distinct one no warning; public guard exit 1; checker output reports 112 example frames | spec |

## B. Added cases (TC-Q)

### B1. Environment and repo (AC-FE-01, AC-DC-01)

| TC | AC | Test | Expected | Auto |
|---|---|---|---|---|
| TC-Q01 | AC-DC-01 | `grep -c '^## \(Route\|Disclosure\|Make or re-make a role\|Frame table\|Byte budget\|Checker rules\|Rights rules\)$' art/README.md`; also run with one heading removed in a temp copy | prints 7; temp copy prints 6 (proves the grep bites) | spec |
| TC-Q02 | AC-FE-01 (a) | `grep -c '^numpy==\|^Pillow==' tools/art/requirements.txt`; no unpinned line (`>=`, `~=`, bare name) for numpy or Pillow; if resvg-py is present it is `==` inside `>=0.5,<0.6` | 2; none unpinned; resvg-py conforms | spec |
| TC-Q03 | AC-FE-01 (a) | Installed versions in `.venv-art` (`pip freeze`) equal the pinned lines | equal | spec |
| TC-Q04 | AC-FE-01 (b) | `git check-ignore -q .venv-art art/work art/pilot`; then `git check-ignore -q art/concepts art/batches public/art` | first exit 0; second exit 1 (committed paths must NOT be ignored) | spec |
| TC-Q05 | AC-FE-01 (d) | `test -s docs/delivery/WI-20261204-04/evidence/doctor.json`; parses as JSON | exit 0, valid JSON | spec |

### B2. Checker clause boundaries (AC-FE-02)

Boundaries use the Brief's inclusive wording; where it is not clear, see Gaps G-03.

| TC | Clause | Fixture | Expected | Auto |
|---|---|---|---|---|
| TC-Q06 | (a) | idle.png missing; idle.webp missing; all four strips absent; a fifth unknown strip present | exit 1 (a) for the first three, naming strip; fifth strip: no failure (assumption G-04) | spec |
| TC-Q07 | (a) | webp and png of `run` differ in one pixel | exit 1 (a) | spec |
| TC-Q08 | (a) | webp that is lossy (not lossless): decoded pixels differ from png | exit 1 (a) | spec |
| TC-Q09 | (b) | height 127, 129; width 1032; strip 1024x256; 9 cells wide 1152 | each exit 1 (b) | spec |
| TC-Q10 | (c) | Opaque pixel on row 120 (fails), row 127 (fails), row 0 (fails), row 7 (fails); alpha 1 on row 121 (fails: "alpha above 0"); row 8 content (passes); row 119 alpha 127 only (fails), alpha 128 (passes) | as stated | spec |
| TC-Q11 | (d) | alpha 1, 3 fail; alpha 4 passes; 248 passes; 249, 254 fail; 255 passes; alpha 0 with RGB (0,0,1) fails | as stated | spec |
| TC-Q12 | (e) | centroid 52 (pass, edge), 76 (pass, edge), 51 and 77 (fail); empty cell (no opaque pixel) handled without crash | boundary as stated; empty cell exit 1 or clear message, never a traceback | spec |
| TC-Q13 | (f) | idle/run cell height at median x1.10 (pass), x1.12 (fail), x0.88 (fail); same deviation in victory and defeat | run and idle fail; victory and defeat NOT checked for (f) | spec |
| TC-Q14 | (g) | Run cells i and i+4 IoU 0.94 (pass) and 0.96 (fail) for i = 0..3; cells identical in victory (fails the "no two cells identical" rule too) | as stated | spec |
| TC-Q15 | (h) | Role total 639 KB passes silently; 641 KB warns, exit 0 | as stated | spec |
| TC-Q16 | (i) | provenance with png hash wrong; prompt sha256 mismatch; route `codex` with model `none`; route `code` with disclosure text altered ("code drawn"); unknown route; invalid JSON; missing field | each exit 1 (i); valid route `code` passes | spec |
| TC-Q17 | (j) | Role missing from visual-concepts.json; missing `source`; concept of 60 words passes, 61 fails; banned words in uppercase "OFFICIAL", mixed "Chính Thức", "ultimate deluxe" in a prompt file | each fails (j) except 60 words | spec |
| TC-Q18 | (k) | Hamming distance exactly 10 warns; 11 no warning; warning never changes exit code; mirrored copy gives no warning (documents the stated limit) | as stated | manual: needs hash-level crafted cells, executed with a script on the real example sheet in Part 2 |
| TC-Q19 | (k) | Example-sheet band that yields not exactly 7 runs: output names the band; total frames not 112 (patch loader to 111) | exit 2 | manual: needs a doctored copy of the example sheet; run in Part 2 |
| TC-Q20 | public-guard | Cell at distance 4 fails; distance 5 passes; portrait hashed whole at distance 4 fails | as stated | spec (strip), manual (portrait) |
| TC-Q21 | CLI | No arguments; unknown flag; `--batch` with a non-integer; `--batch 9`; `--ids` with an id not in the roster; `--report` without a path; nonexistent root | exit 2 with usage (nonexistent root: exit 2 or 1, see G-05); never a Python traceback | spec |
| TC-Q22 | `--report` | A root with one passing and one failing role, `--report r.md` | exit 0; r.md has one row per role folder, each clause result; failing row shows the clause | spec |
| TC-Q23 | `--self-test` | Run it | exit 0; output shows one synthetic set that passes and one that breaks each clause (a) to (l), none skipped | spec |
| TC-Q24 | multiple roots | Two roots, one failing role in the second | exit 1; one summary line per root; failure line `<role_id> <clause> <detail>` | spec |
| TC-Q25 | `--batch k` | batches.json membership: a role folder in the root but outside batch k; a batch k role with no folder | the first is ignored or flagged per spec; the second fails ((a) or a named missing-role message) | spec (see G-06) |
| TC-Q26 | `--gates` extra | Gate entry lacking date; lacking quote; lacking batch id; entry 2 present but pilot entry missing; quote differing in case or trailing space; duplicate dates | each exit 1 naming (l); verbatim match is exact | spec |

### B3. Totals (AC-FE-08)

| TC | Fixture | Expected | Auto |
|---|---|---|---|
| TC-Q27 | Synthetic root with 195 role folders by N + M (e.g. 190 + 5 ruled), total just under 124.8 MB | exit 0; prints N=190, M=5 with ids, N+M=195, total bytes, run-strip bytes, seconds at 6.25 MB/s (124.8 MB prints 19.97 s) | manual: 195 synthetic roles at about 20 KB x 32 is slow to build only in disk, small in effort; run as shell in Part 2 with a script |
| TC-Q28 | 194 + 1; and N+M = 195 but total over 124.8 MB; total exactly 124.8 MB | exit 1 for the first two; exactly 124.8 MB passes (G-03) | manual: same reason |
| TC-Q29 | A ruled role that also has a passing folder; a ruled role with a failing folder | never counted as a character; stated handling in G-07 | manual |

### B4. Portraits (AC-FE-09)

| TC | Fixture | Expected | Auto |
|---|---|---|---|
| TC-Q30 | Folder absent; folder empty | exit 0 both | spec |
| TC-Q31 | Valid V001.webp and .png, 256x256, identical | exit 0 | spec |
| TC-Q32 | 255x256; 256x257; png and webp differing in one pixel; only .webp present; only .png | each exit 1 naming the id | spec |
| TC-Q33 | File named `X999.webp`, `v001.webp`, `V001.jpg`, `notes.txt` | roster-id check: X999 and v001 exit 1; jpg and txt exit 1 (name not a roster id, see G-08) | spec |
| TC-Q34 | Centre-crop: non-square 600x840 source with a marked centre; portrait centre equals source centre crop | pixel compare to a reference crop in the helper | manual: depends on T-FE-10 (G-02) |

### B5. Packer (AC-FE-03)

| TC | Test | Expected | Auto |
|---|---|---|---|
| TC-Q35 | 7 frames; 9 frames; 0 frames; 1 frame | each exit 1, message names the wrong count, no output files written (no padding) | spec |
| TC-Q36 | Frames named 1..8 and 01..08 and 1,2,...,10 (10 frames) | numeric order not lexical: with 8 frames named 1..8 order is 1..8; 10 frames exit 1 | spec |
| TC-Q37 | Frame wider or taller than the cell after scaling; frame of 1x1 px; fully transparent frame | oversize exit 1 per API sketch; transparent frame: no crash (G-09) | spec |
| TC-Q38 | Output geometry: webp 1024x128; png 1024x128; png equals webp pixels; frames left to right; feet on row 119; bounding-box centroid at x = 64 within the packer's rounding (+-1 px) | as stated, then CHK (a) to (e) exit 0 | spec |
| TC-Q39 | Unknown `--anim` name (`jump`); `--out` an existing role dir (overwrite) and a path that does not exist | `jump` exit 1 or 2; existing files overwritten or refused per Gap G-10 | spec |
| TC-Q40 | Source PNGs untouched after pack (sha256 before and after) | equal | spec |

### B6. Concepts, pilot, batches, provenance (AC-FE-04 to 07)

| TC | AC | Test | Expected | Auto |
|---|---|---|---|---|
| TC-Q41 | AC-FE-04 | `--concepts-only --ids V001,W076,I131,N172` on the real file; then `--batch 1` | exit 0; four pilot concepts come first in the file (order check: first four ids) | spec |
| TC-Q42 | AC-FE-04 | `concept_en` states facing right; `source` lists only roster fields (`name_en`, `name_vi`, `faction`, `ability_en`) | A concept without "right" and a `source` field with an unknown field name are flagged. Brief says concept contents "facing right" but not that the checker enforces it, so the first half is manual: read by reviewer | manual: no checker clause for facing |
| TC-Q43 | AC-FE-05 | Pilot has 2 routes x 4 roles: dirs `art/pilot/code/<id>/` and `art/pilot/codex/<id>/` exist; a route that could not make a set has a row with a reason in pilot-report.md | 8 sets or 8 rows | manual: real pilot output |
| TC-Q44 | AC-FE-05 | Pilot report rows carry minutes, image calls, retakes, quota stops, bytes per strip and per role, checker result; each sheet_qc / pixel_qa WARN or FAIL quoted verbatim | all columns non-empty (n/a explicit) | manual |
| TC-Q45 | AC-FE-05 UI states | Board per role: both routes, nearest example crop, four scales 0.6, 0.75, 1.0, 2.0, sky and road, code-drawn caption "code-drawn, no image model", native 56 px figure. Empty column captioned "no set: <reason>" | Visual read of the PNG by the reviewer (image view, not a browser) | manual: image content |
| TC-Q46 | AC-FE-06, 07 | `git ls-files 'art/work/*' '*board-*' '*contact*'` empty; `git ls-files public/art` lists only roles whose batch has a gate | empty; gated only | spec |
| TC-Q47 | AC-FE-07 | Contact sheet shows every role's four animations at 1.0x beside 16 example characters, clause (k) warnings listed under it; exists non-empty | `test -s`; content read by reviewer | manual for content |
| TC-Q48 | AC-FE-06 | batches.json: 8 batches, batch sizes 25 x7 + 20 = 195, no id twice, all ids in roster, batch 1 = V001, W076, I131, N172 + 21 round-robin by faction order Village, Werewolf, Independent, Special | as stated; compute expected membership independently from `role-roster-195.json` per A-86 rule and compare | spec |
| TC-Q49 | AC-FE-06 | Gates: batch k+1 art present in public while gate k missing | exit 1 (l) | spec (covered by TC-10; kept as sequence case) |
| TC-Q50 | Rights, A-92 / NG-04 | `grep -ril 'ultimate deluxe\|official\|chính thức' art/concepts art/batches public/art tools/art` outside the checker's own banned-word list and README rules text | none in concepts or prompts; README Rights section may quote the words, listed | spec |
| TC-Q51 | Rights, A-98 | No file under `public/art` or committed paths equals a crop of the example sheet: `git ls-files` contains no `run-cycle-reference` copy; no file over 220 KB in public/art | none | spec |
| TC-Q52 | Story 4.2 (7-frame run falls to placeholder) | App-side load behaviour is WI-03; here only that the checker catches it (TC-02) | n/a for this WI | n/a |

## Gaps (go to the user, not guessed)

| ID | Gap |
|---|---|
| G-01 | TC numbering: the QA lane row says TC-01 to TC-12, but the Brief also has TC-13 (clause k). Treated as in scope. Confirm. |
| G-02 | AC-FE-09 and TC-12 say "T-FE-10 processes it", but the API sketch has no command for turning a card file into a portrait (only `--portraits` to check). No test can drive it until its command, name and arguments are frozen. TC-12 and TC-Q34 stay manual. |
| G-03 | Inclusive or exclusive limits are unstated: (e) "64 +- 12", (f) "within +-10%", (h) "above", total "at most 124.8 MB" (is a MB 10^6 or 2^20 bytes? 124.8 MB at 6.25 MB/s only fits 10^6). Cases TC-Q12, Q13, Q15, Q28 assume inclusive and decimal MB. |
| G-04 | Extra files in a role folder (a fifth strip, stray files): fail or ignore? Not stated. |
| G-05 | Exit code for a nonexistent root: API sketch gives 2 for "usage"; a missing path could be 1 or 2. |
| G-06 | `--batch k` semantic: does it check that only batch-k roles are in the root, and what happens to a root role outside batch k? Not stated. |
| G-07 | `--totals` handling of a role that is both in `placeholder_by_ruling` and has a folder, or a ruled role whose id is not in the roster. Not stated. |
| G-08 | `--portraits`: which file types count as a "file name that is not a roster id" (a `.jpg`, `.txt`, lowercase id). Not stated. |
| G-09 | Packer on a fully transparent frame, and on exact output overwrite. Not stated. |
| G-10 | `--anim` values other than the four names, and whether PACK overwrites or refuses an existing strip. Not stated. |
| G-11 | AC-FE-02 (f) says per-cell height within 10% of the strip median, but the median for a strip with a wide pose (victory arms up) is not in scope; assumed only run and idle, as written. |
| G-12 | Facing right (concept and art) has no checker clause (Q-06 says so); a left-facing set passes. By design, but no automated test can protect FR/NG-07; stays with Virgo's gate. |
| G-13 | Stories 4.2 second and third criteria (app loads 7-frame set as placeholder; placeholder when no art) and Story 4.3 criteria 1 and 3 (manifest mapping, unmapped image not loaded) are behaviours of WI-02/WI-03, not testable here. Only the checker half (TC-02, TC-Q30 to Q33) is covered. |
| G-14 | AC-FE-05 (c) boards and AC-FE-07 contact sheets: the Brief gives no checkable file contract beyond existence (size, layout, caption position), so content tests are reviewer reads (TC-Q45, Q47). |
| G-15 | AC-FE-01 (a) pins are `<VERSION - verify>` until T-FE-01 runs; TC-Q02 and Q03 check consistency only, not that the versions are right. |
| G-16 | Playwright (`@playwright/test`) is not installed in this repo and no browser is used. Drafted specs use it only as a test runner around `spawnSync`. Part 2 needs either that dev dependency (a package.json change, which needs approval) or a decision to run the same cases as a shell/Python script. The Brief's own command (`run_suite.py ... --base-url none`) presupposes a Playwright project in `tools/art`. |

## Counts per AC

| AC | Cases |
|---|---|
| AC-FE-01 | TC-01, Q02, Q03, Q04, Q05 (5) |
| AC-FE-02 | TC-01 to 08, 10, 13, Q06 to Q26, Q49, Q50 (about 33) |
| AC-FE-03 | TC-01, 04, Q35 to Q40 (8) |
| AC-FE-04 | TC-08, Q17, Q41, Q42 (4) |
| AC-FE-05 | TC-09, Q43 to Q45 (4) |
| AC-FE-06 | TC-10, Q46, Q48, Q49 (4) |
| AC-FE-07 | TC-10, 13, Q46, Q47 (4) |
| AC-FE-08 | TC-06, 11, Q27 to Q29 (5) |
| AC-FE-09 | TC-12, Q30 to Q34 (6) |
| AC-DC-01 | TC-Q01 (1) |

Total 13 Brief cases + 50 TC-Q (Q52 is n/a) = 63 rows.
