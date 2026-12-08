#!/usr/bin/env python3
"""Generate race-flow.bpmn and the DMN files for MA SOI RACE requirements validation.

Analysis artifacts only: the product has no workflow engine. Files still follow the
camunda-senior-agent skill's 8.9 skeleton so they open laid out in Camunda Modeler.
Run: python3 build_models.py   (writes into the parent models/ folder)
"""
import os
from xml.sax.saxutils import escape

OUT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VER = "v1.0.0"

# --------------------------------------------------------------------------- DMN

DMN_HEAD = '''<?xml version="1.0" encoding="UTF-8"?>
<definitions xmlns="https://www.omg.org/spec/DMN/20191111/MODEL/"
    xmlns:dmndi="https://www.omg.org/spec/DMN/20191111/DMNDI/"
    xmlns:dc="http://www.omg.org/spec/DMN/20180521/DC/"
    xmlns:di="http://www.omg.org/spec/DMN/20180521/DI/"
    xmlns:modeler="http://camunda.org/schema/modeler/1.0"
    xmlns:zeebe="http://camunda.org/schema/zeebe/1.0"
    id="%s" name="%s" namespace="http://camunda.org/schema/1.0/dmn"
    exporter="Camunda Modeler" exporterVersion="5.51.1"
    modeler:executionPlatform="Camunda Cloud" modeler:executionPlatformVersion="8.9.0">
'''


def decision_xml(d):
    """d: id, name, doc, hp, inputs[(key,label,expr,type)], outputs[(key,label,name,type)],
    rules[(rid, desc, [in...], [out...])], requires[decision ids]"""
    did = d["id"]
    x = ['  <decision id="%s" name="%s">' % (did, escape(d["name"]))]
    x.append('    <description>%s</description>' % escape(d["doc"]))
    x.append('    <extensionElements><zeebe:versionTag value="%s" /></extensionElements>' % VER)
    for req in d.get("requires", []):
        x.append('    <informationRequirement id="InfoReq_%s_%s">' % (did, req))
        x.append('      <requiredDecision href="#%s" />' % req)
        x.append('    </informationRequirement>')
    hp = d["hp"]
    x.append('    <decisionTable id="Table_%s" hitPolicy="%s">' % (did, hp))
    for key, label, expr, tr in d["inputs"]:
        x.append('      <input id="Input_%s_%s" label="%s">' % (did, key, escape(label)))
        x.append('        <inputExpression id="InputExpr_%s_%s" typeRef="%s"><text>%s</text></inputExpression>'
                 % (did, key, tr, escape(expr)))
        x.append('      </input>')
    for key, label, name, tr in d["outputs"]:
        x.append('      <output id="Output_%s_%s" label="%s" name="%s" typeRef="%s" />' % (did, key, escape(label), name, tr))
    for rid, desc, ins, outs in d["rules"]:
        x.append('      <rule id="Rule_%s_%s">' % (did, rid))
        x.append('        <description>%s</description>' % escape(desc))
        for i, e in enumerate(ins):
            x.append('        <inputEntry id="In_%s_%s_%d"><text>%s</text></inputEntry>' % (did, rid, i, escape(e)))
        for i, e in enumerate(outs):
            x.append('        <outputEntry id="Out_%s_%s_%d"><text>%s</text></outputEntry>' % (did, rid, i, escape(e)))
        x.append('      </rule>')
    x.append('    </decisionTable>')
    x.append('  </decision>')
    return "\n".join(x)


def write_dmn(fname, defs_id, name, decisions, positions):
    parts = [DMN_HEAD % (defs_id, escape(name))]
    parts += [decision_xml(d) for d in decisions]
    parts.append('  <dmndi:DMNDI>\n    <dmndi:DMNDiagram id="DMNDiagram_%s">' % defs_id)
    for d in decisions:
        x, y = positions[d["id"]]
        parts.append('      <dmndi:DMNShape id="DMNShape_%s" dmnElementRef="%s">\n'
                     '        <dc:Bounds height="80" width="180" x="%d" y="%d" />\n      </dmndi:DMNShape>' % (d["id"], d["id"], x, y))
    for d in decisions:
        for req in d.get("requires", []):
            sx, sy = positions[req]
            tx, ty = positions[d["id"]]
            parts.append('      <dmndi:DMNEdge id="DMNEdge_%s_%s" dmnElementRef="InfoReq_%s_%s">\n'
                         '        <di:waypoint x="%d" y="%d" />\n        <di:waypoint x="%d" y="%d" />\n      </dmndi:DMNEdge>'
                         % (d["id"], req, d["id"], req, sx + 90, sy, tx + 90, ty + 80))
    parts.append('    </dmndi:DMNDiagram>\n  </dmndi:DMNDI>\n</definitions>\n')
    with open(os.path.join(OUT, fname), "w", encoding="utf-8") as f:
        f.write("\n".join(parts))


FACTIONS = '"VILLAGE","WEREWOLF","INDEPENDENT","SPECIAL"'

DECIDE_RACE_WINNER = dict(
    id="DecideRaceWinner", name="Decide race winner", hp="UNIQUE",
    doc="D20-1 as accepted in discovery-package v2; BR-02, BR-03, BR-04, FR-18, FR-19, FR-20. "
        "Evaluated once per simulation step (A-16, A-34). D20-1 states hit policy F (First), but rule 1 "
        "is the only rule with winner recorded = yes and rules 2 to 5 are pairwise disjoint, so no input "
        "matches two rules and order never matters (dmn_coverage.py, finding MV-14). UNIQUE is chosen so "
        "that a future overlapping rule is flagged instead of silently shadowed. The package's single "
        "column 't_min vs T' is split into two inputs, because rules 4 and 5 compare the step end, "
        "not t_min, with T (finding MV-14).",
    inputs=[("WinnerRecorded", "Winner already recorded", "winnerRecorded", "boolean"),
            ("Crossings", "Finish crossings this step", "crossingsThisStep", "number"),
            ("EarliestVsT", "Earliest crossing at or before T", "if crossingsThisStep = 0 then null else earliestCrossingMs <= expiryMs", "boolean"),
            ("StepEndVsT", "Step end at or after T", "stepEndMs >= expiryMs", "boolean")],
    outputs=[("Action", "Winner action", "winnerAction", "string")],
    rules=[("R1", "D20-1 rule 1, FR-20: a winner is already recorded, declare nothing", ["true", "-", "-", "-"], ['"none"']),
           ("R2", "D20-1 rule 2, BR-03, FR-18: earliest crossing at or before T wins; exact tie on t, seeded draw", ["false", ">= 1", "true", "-"], ['"declareFinisher"']),
           ("R3", "D20-1 rule 3, BR-04: every crossing in this step is after T, timeout pick over all runners", ["false", ">= 1", "false", "-"], ['"timeoutPick"']),
           ("R4", "D20-1 rule 4, BR-04, FR-19: no crossing and the step reaches T, timeout pick", ["false", "0", "-", "true"], ['"timeoutPick"']),
           ("R5", "D20-1 rule 5: no crossing and T not reached, keep racing", ["false", "0", "-", "false"], ['"none"'])])

CLASSIFY_NAME_LINE = dict(
    id="ClassifyNameLine", name="Classify name line", hp="COLLECT",
    doc="One pasted line (FR-03, FR-04, FR-05, FR-06). Hit policy COLLECT: a line can be counted, too "
        "long and a duplicate at once, and FR-05 and FR-06 both ask to mark it, so every applicable mark "
        "is returned. duplicateOfAnotherLine is computed by the screen (trim, NFC, case folding, A-08), "
        "which FEEL cannot do. Length unit is not stated by FR-06 (finding MV-04); string length() counts code points.",
    inputs=[("Blank", "Line blank after trim", 'line.text = null or trim(line.text) = ""', "boolean"),
            ("Length", "Name length after trim", "string length(trim(line.text))", "number"),
            ("Duplicate", "Equal to another line (trim, NFC, case fold)", "line.isDuplicate", "boolean")],
    outputs=[("Mark", "Line mark", "lineMark", "string")],
    rules=[("Skip", "FR-04: blank or whitespace-only line is skipped and not counted", ["true", "-", "-"], ['"skipped"']),
           ("Count", "FR-03: every non-blank line, trimmed, is one participant", ["false", "-", "-"], ['"counted"']),
           ("TooLong", "FR-06: name longer than 40 characters, mark the line", ["false", "> 40", "-"], ['"markedTooLong"']),
           ("Dup", "FR-05: duplicate after trim, NFC, case folding, mark every duplicate line", ["false", "-", "true"], ['"markedDuplicate"'])])

DECIDE_SETUP_BLOCKERS = dict(
    id="DecideSetupBlockers", name="Decide setup blockers", hp="COLLECT",
    doc="FR-02, FR-05, FR-06, FR-07: every reason that keeps Start disabled. Hit policy COLLECT, because "
        "several reasons can hold at once and the screen shows each. No rule matching means no blocker; "
        "DecideSetupOutcome reads the list. clockValueKind is empty, notWhole or whole (FR-02).",
    inputs=[("Count", "Participant count", 'count(lineMarks[list contains(item, "counted")])', "number"),
            ("AnyDup", "Any duplicate line", 'some m in lineMarks satisfies list contains(m, "markedDuplicate")', "boolean"),
            ("AnyLong", "Any too-long line", 'some m in lineMarks satisfies list contains(m, "markedTooLong")', "boolean"),
            ("ClockKind", "Race clock value kind", "clockValueKind", "string"),
            ("Clock", "Race clock seconds", "clockSeconds", "number")],
    outputs=[("Blocker", "Blocker", "blocker", "string")],
    rules=[("Zero", "FR-07: no participants", ["0", "-", "-", "-", "-"], ['"COUNT_ZERO"']),
           ("Over", "FR-07: more than 200 participants", ["> 200", "-", "-", "-", "-"], ['"COUNT_OVER_LIMIT"']),
           ("Dup", "FR-05: duplicate names", ["-", "true", "-", "-", "-"], ['"DUPLICATE_NAMES"']),
           ("Long", "FR-06: a name longer than 40 characters", ["-", "-", "true", "-", "-"], ['"NAME_TOO_LONG"']),
           ("Empty", "FR-02: race clock empty", ["-", "-", "-", '"empty"', "-"], ['"CLOCK_EMPTY"']),
           ("NotWhole", "FR-02: race clock not a whole number", ["-", "-", "-", '"notWhole"', "-"], ['"CLOCK_NOT_WHOLE"']),
           ("Range", "FR-01, FR-02: race clock outside 10-900", ["-", "-", "-", '"whole"', "< 10, > 900"], ['"CLOCK_OUT_OF_RANGE"'])])

DECIDE_SETUP_OUTCOME = dict(
    id="DecideSetupOutcome", name="Decide setup outcome", hp="UNIQUE", requires=["DecideSetupBlockers"],
    doc="FR-02, FR-05, FR-06, FR-07 and Epic-2 INV-1: Start is enabled only with no blocker. Hit policy "
        "UNIQUE: the two rules split the blocker count with no overlap and no gap.",
    inputs=[("Blockers", "Number of blockers", "count(if DecideSetupBlockers = null then [] else DecideSetupBlockers)", "number")],
    outputs=[("Outcome", "Setup outcome", "setupOutcome", "string")],
    rules=[("Enable", "Epic-2 INV-1: no blocker, enable Start", ["0"], ['"enableStart"']),
           ("Disable", "FR-02, FR-05 to FR-07: one or more blockers, Start disabled and reasons shown", ["> 0"], ['"disableStart"'])])

CHECK_ROLE_ENTRY = dict(
    id="CheckRoleEntry", name="Check role entry", hp="COLLECT",
    doc="FR-09 as package v2 states it, per registry entry. Hit policy COLLECT: one entry can break "
        "several rules and FR-09 asks to name every faulty entry (Brief A-57: one error per rule). No rule "
        "matching means the entry is valid. Rule details the package leaves open (blank name, case, '#') "
        "follow Brief A-57 and are flagged in finding MV-05.",
    inputs=[("DupId", "Id used by another entry", "count(roles[id = role.id]) > 1", "boolean"),
            ("NameBlank", "Vietnamese name missing or blank", 'role.name_vi = null or trim(role.name_vi) = ""', "boolean"),
            ("NameLen", "Vietnamese name length", "string length(role.name_vi)", "number"),
            ("Faction", "Faction", "role.faction", "string"),
            ("ColorOk", "Color is # plus 6 hex digits", 'role.color != null and matches(role.color, "^#[0-9A-Fa-f]{6}$")', "boolean")],
    outputs=[("Error", "Entry error", "entryError", "string")],
    rules=[("DupId", "FR-09: duplicate id", ["true", "-", "-", "-", "-"], ['"REGISTRY_DUPLICATE_ID"']),
           ("NoName", "FR-09: role without a Vietnamese name", ["-", "true", "-", "-", "-"], ['"REGISTRY_MISSING_NAME_VI"']),
           ("LongName", "FR-09, A-53: Vietnamese name longer than 32 characters", ["-", "-", "> 32", "-", "-"], ['"REGISTRY_NAME_VI_TOO_LONG"']),
           ("Faction", "FR-09: faction outside the four", ["-", "-", "-", "not(%s)" % FACTIONS, "-"], ['"REGISTRY_FACTION_INVALID"']),
           ("Color", "FR-09: color not a 6-digit hex value", ["-", "-", "-", "-", "false"], ['"REGISTRY_COLOR_INVALID"'])])

DECIDE_REGISTRY_ACCEPTANCE = dict(
    id="DecideRegistryAcceptance", name="Decide registry acceptance", hp="UNIQUE",
    doc="FR-09 registry level. Hit policy UNIQUE: size 0, faulty and clean are disjoint and cover every "
        "registry. faultyEntryCount aggregates CheckRoleEntry over all entries (multi-instance in the "
        "process), which is why there is no DRD edge between the two decisions.",
    inputs=[("Size", "Registry size", "count(roles)", "number"),
            ("Faulty", "Faulty entry count", "count(entryErrorLists[item != null and count(item) > 0])", "number")],
    outputs=[("Outcome", "Registry outcome", "registryOutcome", "string")],
    rules=[("Empty", "FR-09: registry empty, stay in SETUP", ["0", "-"], ['"rejectEmpty"']),
           ("Faulty", "FR-09: one or more faulty entries, stay in SETUP and name them", [">= 1", "> 0"], ['"rejectFaulty"']),
           ("Accept", "FR-08, FR-30: registry valid, deal", [">= 1", "0"], ['"accept"'])])

DECIDE_DECK_PLAN = dict(
    id="DecideDeckPlan", name="Decide deck plan", hp="UNIQUE",
    doc="FR-11, BR-05, Story 1.1: deck size against runner count. Hit policy UNIQUE: the four rules are "
        "disjoint on (registrySize, participantCount, fit) and cover the domain, so a second matching rule "
        "would be a modelling error worth catching. Expected reshuffles = ceiling(p / n) - 1.",
    inputs=[("Size", "Registry size n", "registrySize", "number"),
            ("Count", "Participant count p", "participantCount", "number"),
            ("Fits", "Participants fit one deck", "participantCount <= registrySize", "boolean")],
    outputs=[("Plan", "Deal plan", "dealPlan", "string"),
             ("Reshuffles", "Reshuffles needed", "reshuffleCount", "number"),
             ("MaxCopies", "Most copies of one role", "maxCopiesPerRole", "number")],
    rules=[("NoRoles", "FR-09 rejects an empty registry first, so unreachable after validation", ["< 1", "-", "-"], ['"notDealable"', "null", "null"]),
           ("NoRunners", "FR-07 rejects 0 participants first, so unreachable after validation", [">= 1", "< 1", "-"], ['"notDealable"', "null", "null"]),
           ("OneDeck", "FR-11, Story 1.1 AC 3: p <= n, no reshuffle, no role repeats", [">= 1", ">= 1", "true"], ['"oneDeck"', "0", "1"]),
           ("Reshuffle", "FR-11, BR-05, Story 1.1 AC 1-2: p > n, reshuffle when the deck runs out", [">= 1", ">= 1", "false"],
            ['"reshuffleNeeded"', "ceiling(participantCount / registrySize) - 1", "ceiling(participantCount / registrySize)"])])

DECIDE_DEAL_STEP = dict(
    id="DecideDealStep", name="Decide deal step", hp="UNIQUE",
    doc="FR-11, BR-05: what happens before each card. Reshuffle is lazy, only when a participant still "
        "needs a role and the deck is empty; that reading is what Story 1.1 AC 3 needs (finding MV-16). "
        "Hit policy UNIQUE: three disjoint, complete rules.",
    inputs=[("Left", "Participants still without a role", "participantsLeftToDeal", "number"),
            ("Cards", "Cards left in the deck", "cardsLeftInDeck", "number")],
    outputs=[("Action", "Deal action", "dealAction", "string")],
    rules=[("Done", "FR-11: every participant has exactly one role", ["0", "-"], ['"dealComplete"']),
           ("Deal", "FR-11: give the next card to the next participant in participant order", [">= 1", ">= 1"], ['"dealNextCard"']),
           ("Reshuffle", "FR-11, BR-05: deck exhausted, reshuffle the full registry into a new deck, then deal", [">= 1", "0"], ['"reshuffleThenDeal"'])])

STATES = ["SETUP", "ROLE_SHUFFLING", "CHARACTER_REVEAL", "READY", "START_COUNTDOWN", "RACING", "FINISHED", "WINNER_CELEBRATION"]
DECIDE_HOST_COMMAND = dict(
    id="DecideHostCommand", name="Decide host command", hp="UNIQUE",
    doc="Which host command each state accepts, built only from stated requirements: FR-08, FR-13, FR-14, "
        "FR-23, FR-24, FR-26, FR-27, FR-28, A-12 and spec 4D (Restart Race and New Race are celebration "
        "actions). Hit policy UNIQUE with no catch-all rule on purpose: a state and command pair that no "
        "requirement covers returns null, and the coverage script lists those pairs (finding MV-09).",
    inputs=[("State", "Game state", "gameState", "string"),
            ("Command", "Host command", "hostCommand", "string")],
    outputs=[("Outcome", "Command outcome", "commandOutcome", "string")],
    rules=[("Toggles", "FR-28: fullscreen and mute toggles on every screen", ["-", '"toggleSound","toggleFullscreen"'], ['"accept"']),
           ("Confirm", "FR-08: confirm a valid setup in SETUP (validity is DecideSetupOutcome)", ['"SETUP"', '"confirmSetup"'], ['"accept"']),
           ("Start", "FR-13: Start Race in READY", ['"READY"', '"startRace"'], ['"accept"']),
           ("StartElse", "FR-14: Start Race in any other state is ignored", ['not("READY")', '"startRace"'], ['"ignore"']),
           ("NewRace", "FR-24: New Race in READY or WINNER_CELEBRATION", ['"READY","WINNER_CELEBRATION"', '"newRace"'], ['"accept"']),
           ("Restart", "FR-23, spec 4D: Restart Race from the celebration", ['"WINNER_CELEBRATION"', '"restartRace"'], ['"accept"']),
           ("NoAbort", "A-12: no control to abort, restart or set up anew while RACING", ['"RACING"', '"newRace","restartRace"'], ['"ignore"']),
           ("Search", "FR-26: search a name during the race", ['"RACING"', '"searchName"'], ['"accept"']),
           ("Follow", "FR-27: Follow leader while racing", ['"RACING"', '"toggleFollowLeader"'], ['"accept"'])])


def build_dmn():
    write_dmn("decide-race-winner.dmn", "Definitions_DecideRaceWinner", "Decide race winner (D20-1)",
              [DECIDE_RACE_WINNER], {"DecideRaceWinner": (160, 100)})
    write_dmn("validate-participant-setup.dmn", "Definitions_ValidateParticipantSetup", "Validate participant setup",
              [CLASSIFY_NAME_LINE, DECIDE_SETUP_BLOCKERS, DECIDE_SETUP_OUTCOME],
              {"ClassifyNameLine": (160, 300), "DecideSetupBlockers": (420, 300), "DecideSetupOutcome": (420, 100)})
    write_dmn("validate-role-registry.dmn", "Definitions_ValidateRoleRegistry", "Validate role registry (FR-09)",
              [CHECK_ROLE_ENTRY, DECIDE_REGISTRY_ACCEPTANCE],
              {"CheckRoleEntry": (160, 100), "DecideRegistryAcceptance": (420, 100)})
    write_dmn("deal-roles.dmn", "Definitions_DealRoles", "Deal roles (FR-10, FR-11, BR-05)",
              [DECIDE_DECK_PLAN, DECIDE_DEAL_STEP],
              {"DecideDeckPlan": (160, 100), "DecideDealStep": (420, 100)})
    write_dmn("host-command-guard.dmn", "Definitions_HostCommandGuard", "Host command guard",
              [DECIDE_HOST_COMMAND], {"DecideHostCommand": (160, 100)})


# --------------------------------------------------------------------------- BPMN

X0, Y0, DX, DY = 160, 300, 150, 130
SIZE = {"task": (100, 80), "event": (36, 36), "gateway": (50, 50)}
KIND = {"startEvent": "event", "endEvent": "event", "intermediateCatchEvent": "event",
        "intermediateThrowEvent": "event", "userTask": "task", "serviceTask": "task",
        "businessRuleTask": "task", "exclusiveGateway": "gateway"}

nodes, flows, order = {}, [], []


def node(nid, tag, name, col, row, doc, scope="P", **kw):
    w, h = SIZE[KIND[tag]]
    cx, cy = X0 + col * DX, Y0 + row * DY
    nodes[nid] = dict(id=nid, tag=tag, name=name, doc=doc, scope=scope, x=cx - w / 2, y=cy - h / 2, w=w, h=h,
                      cx=cx, cy=cy, inc=[], out=[], **kw)
    order.append(nid)


def flow(fid, s, t, name="", cond=None, doc="", default=False, mode="auto", yv=None):
    flows.append(dict(id=fid, s=s, t=t, name=name, cond=cond, doc=doc, default=default, mode=mode, yv=yv))
    if s in nodes:
        nodes[s]["out"].append(fid)
    if t in nodes:
        nodes[t]["inc"].append(fid)
    if default:
        nodes[s]["default"] = fid


def u(nid, name, col, row, doc, form, scope="P"):
    node(nid, "userTask", name, col, row, doc, scope, form=form)


def s(nid, name, col, row, doc, job, scope="P"):
    node(nid, "serviceTask", name, col, row, doc, scope, job=job)


def brt(nid, name, col, row, doc, dec, res, scope="P", mi=None):
    node(nid, "businessRuleTask", name, col, row, doc, scope, dec=dec, res=res, mi=mi)


def gw(nid, name, col, row, doc, scope="P"):
    node(nid, "exclusiveGateway", name, col, row, doc, scope)


def ev(nid, tag, name, col, row, doc, scope="P", msg=None, timer=None, interrupting=True):
    node(nid, tag, name, col, row, doc, scope, msg=msg, timer=timer, interrupting=interrupting)


MESSAGES = {
    "Message_NextFrameDrawn": "Msg_NextFrameDrawn",
    "Message_RunnerNameSearched": "Msg_RunnerNameSearched",
    "Message_FollowLeaderToggled": "Msg_FollowLeaderToggled",
    "Message_SoundOrFullscreenToggled": "Msg_SoundOrFullscreenToggled",
    "Message_HostCommandReceived": "Msg_HostCommandReceived",
    "Message_GameClosed": "Msg_GameClosed",
}

# ---- main flow: SETUP
ev("StartEvent_GameOpened", "startEvent", "Game opened", 0, 0,
   "State SETUP. FR-01 (clock default 60), FR-38 (roster credit on the setup screen), FR-28 (toggles available).")
gw("Gateway_SetupMerge", "", 1, 0, "Merge: every way into SETUP (FR-02 to FR-07 corrections, FR-09 registry failure, FR-24 New Race).")
u("Task_EnterRaceSetup", "Enter race clock and names", 2, 0,
  "Host action (G-01 actions 1 and 2). State SETUP. FR-01, FR-03 (one trimmed non-blank line per participant, preview within 200 ms), FR-38. "
  "Live validation: each edit completes this task and runs the checks that follow.", "screen-a-race-setup")
brt("Task_ClassifyNameLines", "Classify name lines", 3, 0, "FR-03, FR-04, FR-05, FR-06. One evaluation per pasted line.",
    "ClassifyNameLine", "lineMark", mi=("=nameLines", "line", "lineMarks", "=lineMark"))
brt("Task_ValidateSetup", "Validate participant setup", 4, 0, "FR-02, FR-05, FR-06, FR-07, Epic-2 INV-1.",
    "DecideSetupOutcome", "setupOutcome")
gw("Gateway_SetupValid", "Setup valid?", 5, 0, "FR-02, FR-05, FR-06, FR-07: Start stays disabled while any blocker holds.")
s("Task_MarkSetupFaults", "Mark faulty lines and disable start", 5, 1,
  "FR-02 (show the allowed range), FR-05 (mark every duplicate line), FR-06 (mark the line), FR-07 (show count against 200).", "mark-setup-faults")
u("Task_ConfirmSetup", "Confirm setup", 6, 0,
  "Host action (G-01 action 3). FR-08. The spec calls this button Start Race; FR-14 ignores Start Race outside READY (finding MV-07).", "screen-a-race-setup")
gw("Gateway_SetupConfirmed", "Setup confirmed?", 7, 0, "FR-08: confirm a valid setup, or keep editing.")
# ---- ROLE_SHUFFLING
s("Task_CreateRaceSeed", "Create race seed", 8, 0, "State ROLE_SHUFFLING. FR-08, FR-33 (debug seed parameter), BR-06.", "create-race-seed")
s("Task_LoadRoleRegistry", "Load role registry", 9, 0,
  "FR-08, FR-30. A file that cannot be fetched or parsed has no stated behaviour (finding MV-03).", "load-role-registry")
brt("Task_CheckRoleEntries", "Check role entries", 10, 0, "FR-09, A-53. One evaluation per registry entry.",
    "CheckRoleEntry", "entryErrors", mi=("=roles", "role", "entryErrorLists", "=entryErrors"))
brt("Task_DecideRegistryAcceptance", "Decide registry acceptance", 11, 0, "FR-09.", "DecideRegistryAcceptance", "registryOutcome")
gw("Gateway_RegistryValid", "Registry valid?", 12, 0, "FR-09. FR-09 says stay in SETUP; D19 says ROLE_SHUFFLING returns to SETUP (finding MV-01).")
s("Task_ShowRegistryFaults", "Name faulty registry entries", 12, 1,
  "FR-09. Back to SETUP. The registry is a static file, so confirming again fails the same way (finding MV-02).", "show-registry-faults")
brt("Task_PlanDeck", "Plan role deck", 13, 0, "FR-11, BR-05, Story 1.1.", "DecideDeckPlan", "deckPlan")
s("Task_ShuffleDeck", "Shuffle role deck", 14, 0, "FR-10 (Fisher-Yates, race seed), NFR-06, BR-01, BR-06.", "shuffle-role-deck")
gw("Gateway_DealMerge", "", 15, 0, "Merge: next card (FR-11).")
brt("Task_DecideDealStep", "Decide next deal step", 16, 0, "FR-11, BR-05.", "DecideDealStep", "dealAction")
gw("Gateway_DealStep", "Next deal step?", 17, 0, "FR-11, BR-05.")
s("Task_ReshuffleDeck", "Reshuffle full registry", 17, 2, "FR-11 (reshuffle the full registry into a new deck), BR-05.", "reshuffle-role-deck")
gw("Gateway_DealCardMerge", "", 18, 1, "Merge before dealing a card (FR-11).")
s("Task_DealRole", "Deal role to next participant", 19, 1, "FR-11 (exactly one role each, participant order), BR-05, BR-06.", "deal-role")
# ---- CHARACTER_REVEAL, READY
s("Task_RevealCharacters", "Reveal dealt characters", 18, 0,
  "State CHARACTER_REVEAL. FR-12, FR-35, FR-36, FR-37 (placeholder-art badge), FR-31.", "reveal-characters")
ev("Event_ReadyToRace", "intermediateThrowEvent", "Ready to race", 19, 0,
   "State READY. FR-12 says 'then enter READY' with no trigger (finding MV-08; Brief A-39 proposes revealDone()).")
gw("Gateway_ReadyMerge", "", 20, 0, "Merge: READY after reveal or after Restart Race (FR-23).")
u("Task_ChooseReadyAction", "Start race or set up a new one", 21, 0,
  "Host action (G-01 action 4). State READY. FR-13 (Start Race), FR-24 (New Race offered in READY), FR-14.", "screen-b-character-reveal")
gw("Gateway_ReadyChoice", "Host choice in ready?", 22, 0, "FR-13, FR-24.")
s("Task_PrefillSetup", "Prefill setup with previous clock and names", 22, -1,
  "FR-24: back to SETUP, previous clock and names prefilled, no page reload. Shared by READY and WINNER_CELEBRATION.", "prefill-setup")
ev("Event_StartCountdownElapsed", "intermediateCatchEvent", "Start countdown elapsed", 23, 0,
   "State START_COUNTDOWN. FR-13 (3 s), A-06, FR-29 (countdown cue). Host can only toggle sound and fullscreen here (FR-14, FR-28).",
   timer="PT3S")
s("Task_StartRaceClock", "Start race clock", 24, 0, "State RACING. FR-13, FR-17 (clock shown), FR-29 (race start cue), A-34 (T = clock seconds after RACING began).", "start-race-clock")

# ---- RACING subprocess
SP = "SubProcess_Race"
ev("StartEvent_RaceClockStarted", "startEvent", "Race clock started", 25, 0, "RACING begins. FR-13.", scope=SP)
gw("Gateway_FrameMerge", "", 26, 0, "Merge: each animation frame (A-16).", scope=SP)
s("Task_ComputeStepsDue", "Compute simulation steps due", 27, 0,
  "A-16 (fixed 60 Hz step from wall-clock time, catch-up capped at 5 s of steps per frame), A-34, NFR-03.", "compute-steps-due", scope=SP)
gw("Gateway_StepMerge", "", 28, 0, "Merge: next simulation step (A-16).", scope=SP)
s("Task_AdvanceRunners", "Advance runners one step", 29, 0,
  "FR-15 (seeded speed variation, no role, name or lane input), FR-16 (stay in lane), FR-34 (pace-to-clock), BR-01, BR-06. FR-17 and FR-25 are rendering, not modelled.",
  "advance-runners", scope=SP)
brt("Task_DecideRaceWinner", "Decide race winner", 30, 0, "D20-1, FR-18, FR-19, FR-20, BR-02, BR-03, BR-04.",
    "DecideRaceWinner", "winnerAction", scope=SP)
gw("Gateway_WinnerAction", "Winner decided?", 31, 0, "D20-1 output.", scope=SP)
s("Task_DeclareFinisher", "Declare earliest finisher", 32, 0,
  "D20-1 rule 2, BR-03 (earliest interpolated crossing; exact tie, seeded draw), FR-18.", "declare-finisher", scope=SP)
s("Task_PickTimeoutWinner", "Pick winner uniformly at random", 32, 1,
  "D20-1 rules 3 and 4, FR-19, BR-04, A-13 (all runners eligible), BR-06.", "pick-timeout-winner", scope=SP)
gw("Gateway_WinnerMerge", "", 33, 0, "Merge: one winner (BR-02).", scope=SP)
ev("EndEvent_WinnerDecided", "endEvent", "Winner decided", 34, 0, "BR-02: exactly one winner.", scope=SP)
gw("Gateway_MoreSteps", "More steps due this frame?", 31, 2,
   "A-16, A-34, NFR-03: after a stall or hidden tab the simulation catches up step by step, so D20-1 sees every step up to T.", scope=SP)
ev("Event_NextFrameDrawn", "intermediateCatchEvent", "Next frame drawn", 27, 2,
   "A-16. While the tab is hidden no frame arrives; on return the catch-up path runs (UC-03 5c).", scope=SP,
   msg="Message_NextFrameDrawn")
ESP1, ESP2 = "SubProcess_FindRunner", "SubProcess_FollowLeader"
ev("StartEvent_RunnerNameSearched", "startEvent", "Runner name searched", 25, 4, "FR-26, UC-06.", scope=ESP1,
   msg="Message_RunnerNameSearched", interrupting=False)
s("Task_HighlightRunnerLane", "Scroll to lane and highlight it", 26, 4, "FR-26 (3 s highlight, A-32). No-match behaviour not stated (finding MV-20).",
  "highlight-runner-lane", scope=ESP1)
ev("EndEvent_RunnerHighlighted", "endEvent", "Runner highlighted", 27, 4, "FR-26.", scope=ESP1)
ev("StartEvent_FollowLeaderToggled", "startEvent", "Follow leader toggled", 29, 4, "FR-27.", scope=ESP2,
   msg="Message_FollowLeaderToggled", interrupting=False)
s("Task_KeepLeaderInView", "Keep leader lane in view", 30, 4, "FR-27.", "keep-leader-in-view", scope=ESP2)
ev("EndEvent_FollowLeaderApplied", "endEvent", "Follow leader applied", 31, 4, "FR-27.", scope=ESP2)

# ---- FINISHED, WINNER_CELEBRATION
s("Task_StopRunners", "Record winner and stop runners", 36, 0,
  "State FINISHED. FR-20 (one winner recorded), FR-21, BR-02, FR-29 (finish cue).", "stop-runners")
s("Task_CelebrateWinner", "Show winner celebration", 37, 0,
  "State WINNER_CELEBRATION. FR-22 (method and final rankings, A-14), FR-35, FR-29 (fanfare). FR-21 gives no trigger for this state (finding MV-08).",
  "celebrate-winner")
u("Task_ChooseNextRace", "Choose restart or new race", 38, 0, "Host action. FR-23, FR-24, spec 4D.", "screen-d-winner-celebration")
gw("Gateway_NextRace", "Next race?", 39, 0, "FR-23, FR-24.")
s("Task_DrawNewSeed", "Draw new race seed", 39, 1, "FR-23 (same participants and roles, new seed, no reload), FR-33 conflict (finding MV-11), NFR-08.", "draw-new-seed")
ev("EndEvent_GameLeft", "endEvent", "Game left", 40, 0,
   "Not stated in the requirements: added so the flow can end. Nothing is kept (A-11, NG-06).")

# ---- process-level event subprocesses
E1, E2, E3 = "SubProcess_ToggleSettings", "SubProcess_HostCommandGuard", "SubProcess_GameClosed"
ev("StartEvent_SettingToggled", "startEvent", "Sound or fullscreen toggled", 0, 7, "FR-28 (every screen).", scope=E1,
   msg="Message_SoundOrFullscreenToggled", interrupting=False)
s("Task_ApplySetting", "Apply sound or fullscreen setting", 1, 7, "FR-28, FR-29 (cues play only with sound on).", "apply-setting", scope=E1)
ev("EndEvent_SettingApplied", "endEvent", "Setting applied", 2, 7, "FR-28.", scope=E1)
ev("StartEvent_HostCommandReceived", "startEvent", "Host command received", 4, 7,
   "Any host command in any state. FR-14, FR-23, FR-24, A-12.", scope=E2, msg="Message_HostCommandReceived", interrupting=False)
brt("Task_CheckHostCommand", "Check host command against state", 5, 7, "FR-14, FR-23, FR-24, FR-26, FR-27, FR-28, A-12.",
    "DecideHostCommand", "commandOutcome", scope=E2)
gw("Gateway_CommandAllowed", "Command allowed in this state?", 6, 7, "FR-14, A-12. Null result: no requirement covers the pair (finding MV-09).", scope=E2)
ev("EndEvent_CommandAccepted", "endEvent", "Command passed to the flow", 7, 6, "The matching host action above continues.", scope=E2)
ev("EndEvent_CommandIgnored", "endEvent", "Command ignored", 7, 7, "FR-14, A-12, Brief Q-03.", scope=E2)
ev("EndEvent_CommandNotStated", "endEvent", "Command outcome not stated", 7, 8, "Gap: no requirement states the outcome (finding MV-09).", scope=E2)
ev("StartEvent_GameClosed", "startEvent", "Game closed or reloaded", 9, 7,
   "Not a stated requirement. A-11: nothing persists, so a reload in any state loses the race and the names (finding MV-10).",
   scope=E3, msg="Message_GameClosed", interrupting=True)
ev("EndEvent_SessionDiscarded", "endEvent", "Race session discarded", 10, 7, "A-11, NG-06.", scope=E3)

# ---- flows (main)
F = flow
F("Flow_GameOpened", "StartEvent_GameOpened", "Gateway_SetupMerge")
F("Flow_ToEnterSetup", "Gateway_SetupMerge", "Task_EnterRaceSetup")
F("Flow_ToClassify", "Task_EnterRaceSetup", "Task_ClassifyNameLines")
F("Flow_ToValidateSetup", "Task_ClassifyNameLines", "Task_ValidateSetup")
F("Flow_ToSetupValid", "Task_ValidateSetup", "Gateway_SetupValid")
F("Flow_SetupValidYes", "Gateway_SetupValid", "Task_ConfirmSetup", "yes", '=setupOutcome = "enableStart"', "Epic-2 INV-1")
F("Flow_SetupValidNo", "Gateway_SetupValid", "Task_MarkSetupFaults", "no", default=True, doc="FR-02, FR-05, FR-06, FR-07")
F("Flow_SetupFaultsBack", "Task_MarkSetupFaults", "Gateway_SetupMerge", "host corrects", mode="under", yv=Y0 + 230)
F("Flow_ToSetupConfirmed", "Task_ConfirmSetup", "Gateway_SetupConfirmed")
F("Flow_SetupConfirmedYes", "Gateway_SetupConfirmed", "Task_CreateRaceSeed", "yes", '=setupAction = "confirm"', "FR-08")
F("Flow_SetupConfirmedEdit", "Gateway_SetupConfirmed", "Gateway_SetupMerge", "edited", default=True, mode="under", yv=Y0 + 245, doc="FR-03")
F("Flow_ToLoadRegistry", "Task_CreateRaceSeed", "Task_LoadRoleRegistry")
F("Flow_ToCheckEntries", "Task_LoadRoleRegistry", "Task_CheckRoleEntries")
F("Flow_ToRegistryAcceptance", "Task_CheckRoleEntries", "Task_DecideRegistryAcceptance")
F("Flow_ToRegistryValid", "Task_DecideRegistryAcceptance", "Gateway_RegistryValid")
F("Flow_RegistryValidYes", "Gateway_RegistryValid", "Task_PlanDeck", "yes", '=registryOutcome = "accept"', "FR-08")
F("Flow_RegistryValidNo", "Gateway_RegistryValid", "Task_ShowRegistryFaults", "no", default=True, doc="FR-09")
F("Flow_RegistryFaultsBack", "Task_ShowRegistryFaults", "Gateway_SetupMerge", "stay in SETUP", mode="under", yv=Y0 + 260, doc="FR-09")
F("Flow_ToShuffle", "Task_PlanDeck", "Task_ShuffleDeck")
F("Flow_ToDealMerge", "Task_ShuffleDeck", "Gateway_DealMerge")
F("Flow_ToDealStep", "Gateway_DealMerge", "Task_DecideDealStep")
F("Flow_ToDealGateway", "Task_DecideDealStep", "Gateway_DealStep")
F("Flow_DealNext", "Gateway_DealStep", "Gateway_DealCardMerge", "next card", '=dealAction = "dealNextCard"', "FR-11")
F("Flow_DealReshuffle", "Gateway_DealStep", "Task_ReshuffleDeck", "deck empty", '=dealAction = "reshuffleThenDeal"', "FR-11, BR-05")
F("Flow_DealComplete", "Gateway_DealStep", "Task_RevealCharacters", "all dealt", '=dealAction = "dealComplete"', "FR-11, FR-12")
F("Flow_ReshuffledToDeal", "Task_ReshuffleDeck", "Gateway_DealCardMerge")
F("Flow_ToDealRole", "Gateway_DealCardMerge", "Task_DealRole")
F("Flow_DealRoleBack", "Task_DealRole", "Gateway_DealMerge", mode="under", yv=Y0 + 230)
F("Flow_ToReady", "Task_RevealCharacters", "Event_ReadyToRace")
F("Flow_ToReadyMerge", "Event_ReadyToRace", "Gateway_ReadyMerge")
F("Flow_ToChooseReady", "Gateway_ReadyMerge", "Task_ChooseReadyAction")
F("Flow_ToReadyChoice", "Task_ChooseReadyAction", "Gateway_ReadyChoice")
F("Flow_ReadyStart", "Gateway_ReadyChoice", "Event_StartCountdownElapsed", "Start Race", '=hostChoice = "startRace"', "FR-13")
F("Flow_ReadyNewRace", "Gateway_ReadyChoice", "Task_PrefillSetup", "New Race", '=hostChoice = "newRace"', "FR-24")
F("Flow_PrefillBack", "Task_PrefillSetup", "Gateway_SetupMerge", mode="left", doc="FR-24")
F("Flow_ToStartClock", "Event_StartCountdownElapsed", "Task_StartRaceClock")
F("Flow_ToRace", "Task_StartRaceClock", SP)
F("Flow_RaceToStop", SP, "Task_StopRunners")
F("Flow_ToCelebrate", "Task_StopRunners", "Task_CelebrateWinner")
F("Flow_ToChooseNext", "Task_CelebrateWinner", "Task_ChooseNextRace")
F("Flow_ToNextRace", "Task_ChooseNextRace", "Gateway_NextRace")
F("Flow_NextRestart", "Gateway_NextRace", "Task_DrawNewSeed", "Restart Race", '=nextAction = "restartRace"', "FR-23")
F("Flow_NextNewRace", "Gateway_NextRace", "Task_PrefillSetup", "New Race", '=nextAction = "newRace"', "FR-24", mode="over", yv=Y0 - 210)
F("Flow_NextLeave", "Gateway_NextRace", "EndEvent_GameLeft", "host leaves", default=True, doc="not stated; A-11")
F("Flow_RestartBack", "Task_DrawNewSeed", "Gateway_ReadyMerge", mode="under", yv=Y0 + 650, doc="FR-23")
# race subprocess
F("Flow_R_ToFrame", "StartEvent_RaceClockStarted", "Gateway_FrameMerge")
F("Flow_R_ToSteps", "Gateway_FrameMerge", "Task_ComputeStepsDue")
F("Flow_R_ToStepMerge", "Task_ComputeStepsDue", "Gateway_StepMerge")
F("Flow_R_ToAdvance", "Gateway_StepMerge", "Task_AdvanceRunners")
F("Flow_R_ToDecide", "Task_AdvanceRunners", "Task_DecideRaceWinner")
F("Flow_R_ToWinnerGw", "Task_DecideRaceWinner", "Gateway_WinnerAction")
F("Flow_R_Finisher", "Gateway_WinnerAction", "Task_DeclareFinisher", "finisher", '=winnerAction = "declareFinisher"', "D20-1 rule 2")
F("Flow_R_Timeout", "Gateway_WinnerAction", "Task_PickTimeoutWinner", "timeout pick", '=winnerAction = "timeoutPick"', "D20-1 rules 3, 4")
F("Flow_R_None", "Gateway_WinnerAction", "Gateway_MoreSteps", "no winner yet", default=True, doc="D20-1 rules 1, 5")
F("Flow_R_FinisherDone", "Task_DeclareFinisher", "Gateway_WinnerMerge")
F("Flow_R_TimeoutDone", "Task_PickTimeoutWinner", "Gateway_WinnerMerge")
F("Flow_R_ToEnd", "Gateway_WinnerMerge", "EndEvent_WinnerDecided")
F("Flow_R_MoreYes", "Gateway_MoreSteps", "Gateway_StepMerge", "yes, catch up", "=stepsDue > 0", "A-16, A-34, NFR-03", mode="under", yv=Y0 + 330)
F("Flow_R_MoreNo", "Gateway_MoreSteps", "Event_NextFrameDrawn", "no", default=True, mode="left")
F("Flow_R_FrameBack", "Event_NextFrameDrawn", "Gateway_FrameMerge", mode="under", yv=Y0 + 345)
F("Flow_E1a", "StartEvent_RunnerNameSearched", "Task_HighlightRunnerLane")
F("Flow_E1b", "Task_HighlightRunnerLane", "EndEvent_RunnerHighlighted")
F("Flow_E2a", "StartEvent_FollowLeaderToggled", "Task_KeepLeaderInView")
F("Flow_E2b", "Task_KeepLeaderInView", "EndEvent_FollowLeaderApplied")
# process event subprocesses
F("Flow_T1", "StartEvent_SettingToggled", "Task_ApplySetting")
F("Flow_T2", "Task_ApplySetting", "EndEvent_SettingApplied")
F("Flow_C1", "StartEvent_HostCommandReceived", "Task_CheckHostCommand")
F("Flow_C2", "Task_CheckHostCommand", "Gateway_CommandAllowed")
F("Flow_CAccept", "Gateway_CommandAllowed", "EndEvent_CommandAccepted", "accept", '=commandOutcome = "accept"', "FR-13, FR-23, FR-24, FR-26, FR-27, FR-28")
F("Flow_CIgnore", "Gateway_CommandAllowed", "EndEvent_CommandIgnored", "ignore", '=commandOutcome = "ignore"', "FR-14, A-12")
F("Flow_CNotStated", "Gateway_CommandAllowed", "EndEvent_CommandNotStated", "not stated", default=True, doc="MV-09")
F("Flow_G1", "StartEvent_GameClosed", "EndEvent_SessionDiscarded")

SUBS = {
    SP: dict(name="Race running", doc="State RACING. FR-15 to FR-19, FR-26, FR-27, BR-01 to BR-04, BR-06, NFR-03. "
             "No host control ends it early (A-12).", event=False),
    ESP1: dict(name="Runner lookup", doc="FR-26, only while RACING.", event=True, parent=SP),
    ESP2: dict(name="Leader follow", doc="FR-27, only while RACING.", event=True, parent=SP),
    E1: dict(name="Setting toggle", doc="FR-28, every state.", event=True),
    E2: dict(name="Host command guard", doc="FR-14, A-12, MV-09.", event=True),
    E3: dict(name="Game closing", doc="Not stated; A-11, MV-10.", event=True),
}


def sub_bounds(sid):
    kids = [nodes[n] for n in order if nodes[n]["scope"] == sid]
    for k, v in SUBS.items():
        if v.get("parent") == sid:
            kids.append(sub_bounds(k))
    x1 = min(k["x"] for k in kids) - 40
    y1 = min(k["y"] for k in kids) - 40
    x2 = max(k["x"] + k["w"] for k in kids) + 40
    y2 = max(k["y"] + k["h"] for k in kids) + 40
    return dict(id=sid, x=x1, y=y1, w=x2 - x1, h=y2 - y1, cx=(x1 + x2) / 2, cy=Y0, tag="subProcess")


def geom(nid):
    return nodes[nid] if nid in nodes else sub_bounds(nid)


def route(f):
    a, b = geom(f["s"]), geom(f["t"])
    mode, yv = f["mode"], f["yv"]
    acy = a["cy"] if a["tag"] != "subProcess" else Y0
    bcy = b["cy"] if b["tag"] != "subProcess" else Y0
    if mode == "under":
        return [(a["cx"], a["y"] + a["h"]), (a["cx"], yv), (b["cx"], yv), (b["cx"], b["y"] + b["h"])]
    if mode == "over":
        return [(a["cx"], a["y"]), (a["cx"], yv), (b["cx"], yv), (b["cx"], b["y"])]
    if mode == "left":
        if abs(acy - bcy) < 1:
            return [(a["x"], acy), (b["x"] + b["w"], bcy)]
        return [(a["x"], acy), (b["cx"], acy), (b["cx"], b["y"] if bcy > acy else b["y"] + b["h"])]
    if abs(a["cx"] - b["cx"]) < 1:
        if bcy > acy:
            return [(a["cx"], a["y"] + a["h"]), (b["cx"], b["y"])]
        return [(a["cx"], a["y"]), (b["cx"], b["y"] + b["h"])]
    if abs(acy - bcy) < 1:
        return [(a["x"] + a["w"], acy), (b["x"], bcy)]
    if a["tag"] == "exclusiveGateway":
        return [(a["cx"], a["y"] + a["h"] if bcy > acy else a["y"]), (a["cx"], bcy), (b["x"], bcy)]
    if b["tag"] == "exclusiveGateway":
        return [(a["x"] + a["w"], acy), (b["cx"], acy), (b["cx"], b["y"] + b["h"] if acy > bcy else b["y"])]
    mx = (a["x"] + a["w"] + b["x"]) / 2
    return [(a["x"] + a["w"], acy), (mx, acy), (mx, bcy), (b["x"], bcy)]


def node_xml(n, ind):
    p = " " * ind
    tag = n["tag"]
    attrs = 'id="%s"' % n["id"]
    if n["name"]:
        attrs += ' name="%s"' % escape(n["name"])
    if tag == "exclusiveGateway" and n.get("default"):
        attrs += ' default="%s"' % n["default"]
    if tag == "startEvent" and n["scope"] in SUBS and SUBS[n["scope"]]["event"]:
        attrs += ' isInterrupting="%s"' % ("true" if n["interrupting"] else "false")
    x = ['%s<bpmn:%s %s>' % (p, tag, attrs), '%s  <bpmn:documentation>%s</bpmn:documentation>' % (p, escape(n["doc"]))]
    ext = []
    if tag == "userTask":
        ext += ['<zeebe:userTask />', '<zeebe:formDefinition externalReference="%s" />' % n["form"]]
    elif tag == "serviceTask":
        ext.append('<zeebe:taskDefinition type="%s" />' % n["job"])
    elif tag == "businessRuleTask":
        ext.append('<zeebe:calledDecision decisionId="%s" resultVariable="%s" bindingType="deployment" />' % (n["dec"], n["res"]))
    if ext:
        x.append('%s  <bpmn:extensionElements>%s</bpmn:extensionElements>' % (p, "".join(ext)))
    for fid in n["inc"]:
        x.append('%s  <bpmn:incoming>%s</bpmn:incoming>' % (p, fid))
    for fid in n["out"]:
        x.append('%s  <bpmn:outgoing>%s</bpmn:outgoing>' % (p, fid))
    if n.get("mi"):
        coll, el, oc, oe = n["mi"]
        x.append('%s  <bpmn:multiInstanceLoopCharacteristics><bpmn:extensionElements>'
                 '<zeebe:loopCharacteristics inputCollection="%s" inputElement="%s" outputCollection="%s" outputElement="%s" />'
                 '</bpmn:extensionElements></bpmn:multiInstanceLoopCharacteristics>' % (p, coll, el, oc, oe))
    if n.get("msg"):
        x.append('%s  <bpmn:messageEventDefinition id="%s_Def" messageRef="%s" />' % (p, n["id"], n["msg"]))
    if n.get("timer"):
        x.append('%s  <bpmn:timerEventDefinition id="%s_Def"><bpmn:timeDuration xsi:type="bpmn:tFormalExpression">%s</bpmn:timeDuration></bpmn:timerEventDefinition>'
                 % (p, n["id"], n["timer"]))
    x.append('%s</bpmn:%s>' % (p, tag))
    return "\n".join(x)


def flow_xml(f, ind):
    p = " " * ind
    attrs = 'id="%s"' % f["id"]
    if f["name"]:
        attrs += ' name="%s"' % escape(f["name"])
    attrs += ' sourceRef="%s" targetRef="%s"' % (f["s"], f["t"])
    inner = []
    if f["doc"]:
        inner.append('<bpmn:documentation>%s</bpmn:documentation>' % escape(f["doc"]))
    if f["cond"]:
        inner.append('<bpmn:conditionExpression xsi:type="bpmn:tFormalExpression">%s</bpmn:conditionExpression>' % escape(f["cond"]))
    if not inner:
        return '%s<bpmn:sequenceFlow %s />' % (p, attrs)
    return '%s<bpmn:sequenceFlow %s>%s</bpmn:sequenceFlow>' % (p, attrs, "".join(inner))


def scope_xml(scope, ind):
    out = []
    for sid, sd in SUBS.items():
        if sd.get("parent", "P") == scope:
            p = " " * ind
            attrs = 'id="%s" name="%s"' % (sid, escape(sd["name"]))
            if sd["event"]:
                attrs += ' triggeredByEvent="true"'
            out.append('%s<bpmn:subProcess %s>' % (p, attrs))
            out.append('%s  <bpmn:documentation>%s</bpmn:documentation>' % (p, escape(sd["doc"])))
            for fid in [f["id"] for f in flows if f["t"] == sid]:
                out.append('%s  <bpmn:incoming>%s</bpmn:incoming>' % (p, fid))
            for fid in [f["id"] for f in flows if f["s"] == sid]:
                out.append('%s  <bpmn:outgoing>%s</bpmn:outgoing>' % (p, fid))
            out.append(scope_xml(sid, ind + 2))
            out.append('%s</bpmn:subProcess>' % p)
    for nid in order:
        if nodes[nid]["scope"] == scope:
            out.append(node_xml(nodes[nid], ind))
    for f in flows:
        if scope_of(f["s"]) == scope:
            out.append(flow_xml(f, ind))
    return "\n".join(o for o in out if o)


def scope_of(nid):
    if nid in nodes:
        return nodes[nid]["scope"]
    return SUBS[nid].get("parent", "P")


def di_xml():
    out = []
    for sid in SUBS:
        b = sub_bounds(sid)
        out.append('      <bpmndi:BPMNShape id="%s_di" bpmnElement="%s" isExpanded="true">\n'
                   '        <dc:Bounds x="%d" y="%d" width="%d" height="%d" />\n      </bpmndi:BPMNShape>' % (sid, sid, b["x"], b["y"], b["w"], b["h"]))
    for nid in order:
        n = nodes[nid]
        marker = ' isMarkerVisible="true"' if n["tag"] == "exclusiveGateway" else ""
        out.append('      <bpmndi:BPMNShape id="%s_di" bpmnElement="%s"%s>\n'
                   '        <dc:Bounds x="%d" y="%d" width="%d" height="%d" />\n      </bpmndi:BPMNShape>' % (nid, nid, marker, n["x"], n["y"], n["w"], n["h"]))
    for f in flows:
        wps = "".join('\n        <di:waypoint x="%d" y="%d" />' % (x, y) for x, y in route(f))
        out.append('      <bpmndi:BPMNEdge id="%s_di" bpmnElement="%s">%s\n      </bpmndi:BPMNEdge>' % (f["id"], f["id"], wps))
    return "\n".join(out)


def build_bpmn():
    msgs = "\n".join('  <bpmn:message id="%s" name="%s">\n    <bpmn:extensionElements><zeebe:subscription correlationKey="=sessionId" /></bpmn:extensionElements>\n  </bpmn:message>'
                     % (k, v) for k, v in MESSAGES.items())
    xml = '''<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL"
    xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI"
    xmlns:dc="http://www.omg.org/spec/DD/20100524/DC"
    xmlns:di="http://www.omg.org/spec/DD/20100524/DI"
    xmlns:zeebe="http://camunda.org/schema/zeebe/1.0"
    xmlns:modeler="http://camunda.org/schema/modeler/1.0"
    xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
    id="Definitions_RaceFlow" targetNamespace="http://bpmn.io/schema/bpmn"
    exporter="Camunda Modeler" exporterVersion="5.51.1"
    modeler:executionPlatform="Camunda Cloud" modeler:executionPlatformVersion="8.9.0">
  <bpmn:process id="RaceFlowProcess" name="Race flow" isExecutable="true">
    <bpmn:documentation>MA SOI RACE host flow from opening the game to a celebrated winner and on to Restart Race or New Race. Analysis artifact for requirements validation (discovery-package v2); the product has no workflow engine. Job types and decision ids name the engine or screen function each step stands for.</bpmn:documentation>
    <bpmn:extensionElements><zeebe:versionTag value="%s" /></bpmn:extensionElements>
%s
  </bpmn:process>
%s
  <bpmndi:BPMNDiagram id="BPMNDiagram_RaceFlow">
    <bpmndi:BPMNPlane id="BPMNPlane_RaceFlow" bpmnElement="RaceFlowProcess">
%s
    </bpmndi:BPMNPlane>
  </bpmndi:BPMNDiagram>
</bpmn:definitions>
''' % (VER, scope_xml("P", 4), msgs, di_xml())
    with open(os.path.join(OUT, "race-flow.bpmn"), "w", encoding="utf-8") as f:
        f.write(xml)


if __name__ == "__main__":
    build_dmn()
    build_bpmn()
    print("written to", OUT)
