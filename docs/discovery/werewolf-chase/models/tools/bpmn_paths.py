#!/usr/bin/env python3
"""Enumerate paths through race-flow.bpmn and check requirement coverage.

- Main paths: every acyclic path from the process start event to a process end event,
  with the embedded subprocess expanded inline (one path per inner start-to-end path).
- Cycles: every elementary cycle (the loops the host or the game can repeat).
- Event subprocess paths: start-to-end inside each event subprocess.
- Requirement IDs (FR, BR, NFR, A, D20-1) are read from element names, documentation
  and flow documentation along each path.
- Reports FR and BR IDs of discovery-package.md that no path or cycle touches, and any
  node from which no end event is reachable.
Run from the models folder:  python3 tools/bpmn_paths.py
"""
import os
import re
import xml.etree.ElementTree as ET

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NS = "{http://www.omg.org/spec/BPMN/20100524/MODEL}"
IDRE = re.compile(r"\b(?:FR|BR|NFR)-\d+\b|\bA-\d+\b|\bD20-1 rules? [\d, ]+\d|\bD20-1\b")
NODE_TAGS = {"startEvent", "endEvent", "intermediateCatchEvent", "intermediateThrowEvent", "userTask",
             "serviceTask", "businessRuleTask", "exclusiveGateway", "subProcess"}


def local(el):
    return el.tag.split("}")[1]


def text_of(el):
    return " ".join(filter(None, [el.get("name"), el.findtext(NS + "documentation")]))


class Scope:
    def __init__(self, el):
        self.el, self.nodes, self.succ, self.flow_doc = el, {}, {}, {}
        for c in el:
            lt = local(c)
            if lt in NODE_TAGS:
                self.nodes[c.get("id")] = c
            if lt == "sequenceFlow":
                self.succ.setdefault(c.get("sourceRef"), []).append((c.get("targetRef"), c))
        self.start = [n for n, e in self.nodes.items() if local(e) == "startEvent"]
        self.ends = {n for n, e in self.nodes.items() if local(e) == "endEvent"}

    def label(self, nid):
        e = self.nodes[nid]
        return e.get("name") or nid

    def paths(self, frm):
        out = []

        def dfs(n, seen, acc):
            if n in self.ends:
                out.append(acc)
                return
            for t, f in self.succ.get(n, []):
                if t not in seen:
                    dfs(t, seen | {t}, acc + [(f, t)])
        dfs(frm, {frm}, [(None, frm)])
        return out

    def cycles(self):
        ids, found = sorted(self.nodes), []
        for i, s in enumerate(ids):
            allowed = set(ids[i:])

            def dfs(n, path, flows):
                for t, f in self.succ.get(n, []):
                    if t == s:
                        found.append((path, flows + [f]))
                    elif t in allowed and t not in path:
                        dfs(t, path + [t], flows + [f])
            dfs(s, [s], [])
        return found


def ids_in(*els):
    """IDs an element traces to. Unnamed merge gateways and subprocess containers trace
    nothing (their inner elements do); sentences that only cite a finding, or say
    'not modelled' or 'not stated', are not credited."""
    s = set()
    for e in els:
        if e is None or local(e) == "subProcess":
            continue
        if local(e) == "exclusiveGateway" and not e.get("name"):
            continue
        for sentence in re.split(r"(?<=\.)\s+", text_of(e)):
            if re.search(r"finding|not modelled|not stated|Not stated", sentence):
                continue
            s.update(m.strip() for m in IDRE.findall(sentence))
    return s


def main():
    root = ET.parse(os.path.join(HERE, "race-flow.bpmn")).getroot()
    proc = root.find(NS + "process")
    main_scope = Scope(proc)
    subs = {s.get("id"): s for s in proc.iter(NS + "subProcess")}
    embedded = {k: Scope(v) for k, v in subs.items() if v.get("triggeredByEvent") != "true"}
    events = {k: Scope(v) for k, v in subs.items() if v.get("triggeredByEvent") == "true"}
    out, exercised = ["# Process path run", ""], set()

    out.append("## Main paths (acyclic, start to end event, subprocess expanded)")
    out.append("")
    n = 0
    for p in main_scope.paths(main_scope.start[0]):
        variants = [[]]
        for f, nid in p:
            if nid in embedded:
                sc = embedded[nid]
                inner = sc.paths(sc.start[0])
                variants = [v + [(f, nid, main_scope)] + [(g, m, sc) for g, m in ip] for v in variants for ip in inner]
            else:
                variants = [v + [(f, nid, main_scope)] for v in variants]
        for v in variants:
            n += 1
            ids = set()
            labels = []
            for f, nid, sc in v:
                ids |= ids_in(f, sc.nodes.get(nid))
                if local(sc.nodes[nid]) not in ("exclusiveGateway",) or sc.nodes[nid].get("name"):
                    lab = sc.label(nid)
                    if f is not None and f.get("name") and local(sc.nodes.get(f.get("sourceRef"), sc.nodes[nid])) == "exclusiveGateway":
                        lab = "[%s] %s" % (f.get("name"), lab)
                    labels.append(lab)
            exercised |= ids
            out.append("P%02d: %s" % (n, " > ".join(labels)))
            out.append("  IDs: %s" % ", ".join(sorted(ids)))
    out.append("")
    out.append("## Cycles")
    out.append("")
    k = 0
    for name, sc in [("main", main_scope)] + list(embedded.items()):
        for path, flows in sc.cycles():
            k += 1
            ids = set()
            for nid in path:
                ids |= ids_in(sc.nodes[nid])
            for f in flows:
                ids |= ids_in(f)
            exercised |= ids
            out.append("C%02d (%s): %s" % (k, name, " > ".join(sc.label(x) for x in path if sc.nodes[x].get("name"))))
            out.append("  IDs: %s" % ", ".join(sorted(ids)))
    out.append("")
    out.append("## Event subprocess paths")
    out.append("")
    for name, sc in events.items():
        for p in sc.paths(sc.start[0]):
            ids = set()
            for f, nid in p:
                ids |= ids_in(f, sc.nodes[nid])
            ids |= ids_in(subs[name])
            exercised |= ids
            out.append("E (%s): %s" % (name, " > ".join(
                ("[%s] " % f.get("name") if f is not None and f.get("name") else "") + sc.label(nid) for f, nid in p)))
            out.append("  IDs: %s" % ", ".join(sorted(ids)))
    out.append("")

    # reachability of an end event from every node, per scope
    def stuck(sc):
        good, changed = set(sc.ends), True
        while changed:
            changed = False
            for n in sc.nodes:
                if n not in good and any(t in good for t, _ in sc.succ.get(n, [])):
                    good.add(n)
                    changed = True
        return sorted(n for n in set(sc.nodes) - good if sc.nodes[n].get("triggeredByEvent") != "true")
    out.append("## Nodes with no path to an end event")
    out.append("")
    for name, sc in [("main", main_scope)] + list(embedded.items()) + list(events.items()):
        out.append("- %s: %s" % (name, ", ".join(stuck(sc)) or "none"))
    out.append("")

    pkg = open(os.path.join(os.path.dirname(HERE), "discovery-package.md"), encoding="utf-8").read()
    reg = sorted(set(re.findall(r"^\| ((?:FR|BR)-\d+) \|", pkg, re.M)), key=lambda x: (x[:2], int(x.split("-")[1])))
    missing = [r for r in reg if r not in exercised]
    out.append("## FR and BR coverage by paths")
    out.append("")
    out.append("Register entries: %d. Touched by at least one path, cycle or event subprocess path: %d." % (len(reg), len(reg) - len(missing)))
    out.append("Not touched: %s" % (", ".join(missing) or "none"))
    text = "\n".join(out)
    print(text)
    open(os.path.join(HERE, "tools", "bpmn_paths_output.md"), "w", encoding="utf-8").write(text + "\n")


if __name__ == "__main__":
    main()
