# sheet_cut: one painted sheet to a role's five files (WI-20261225-03)

Takes the sheet Virgo sends: 8 figures of one character in 2 rows of 4 on flat magenta (SE, SW, W, NW / NE, E, running, victory). Nothing is traced by hand. Needs `.venv-art` (numpy, Pillow) and `ffmpeg`.

```bash
.venv-art/bin/python tools/art/sheet_cut/cut_role.py SHEET.png --role W076 --kind wolf
.venv-art/bin/python tools/art/sheet_cut/cut_role.py --self-test
```

1. The tool cuts the sheet or refuses it with a reason to send back to Virgo.
2. It writes the files to `art/work/normal-look/roles/<role>/`, `board.png` and `run.mp4` to the review folder, and the gate notes to `art/themes/normal/gate/<role>.json`.
3. Look at the board and the clip. In the notes, set each `open` point to `pass` or `fail` with a word why. A `fail` goes back to Virgo.
4. When Virgo approves, add his words to `art-gates.md`: `| W076 | 2027-01-02 | "his words" |`, with a role id or a batch name. The same words must be in `virgo-answers.md`.
5. Run `chibi_stills.py --approve W076`, then `chibi_stills.py --check --approved W076`.

| File | Content |
|---|---|
| `sheet.py` | Takes the magenta off, finds the eight figures, measures bodies |
| `gait.py` | The run: splits body and legs of figure 7 and makes 8 poses. `KINDS` is the table of joints a body kind |
| `files.py` | The five files, the numbers of AC-FE-13, the gate, the board and the clip |
| `witch/` | V018 only: her sheets had a dark background and a stone tile, so her outlines were traced |

If a run looks wrong, change the kind's row in `KINDS`: hip height, knee place, angles over the eight poses, how much cloth and tail sway.

**A painted run.** When Virgo also sends 8 running poses on one sheet, add `--run RUNSHEET`: `painted.py` uses them instead of building a run. If they are not drawn in running order or on one scale, `runs/<role>.json` says how to put them right; W076 shows every field. The 4% rule for the running poses' height was written for built runs: a painted runner bends more, so the tool still reports it as a fault and a person decides.
