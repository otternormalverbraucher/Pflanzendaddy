import plistlib, subprocess, glob, os
def melde(t, s): print(f"::notice title={t}::" + s.replace("%", "%25").replace("\n", "%0A")[:3800], flush=True)
d = {"WFWorkflowMinimumClientVersion": 900, "WFWorkflowMinimumClientVersionString": "900", "WFWorkflowClientVersion": "2605.0.5",
     "WFWorkflowIcon": {"WFWorkflowIconStartColor": 4292093695, "WFWorkflowIconGlyphNumber": 59511}, "WFWorkflowImportQuestions": [],
     "WFWorkflowTypes": [], "WFWorkflowInputContentItemClasses": ["WFStringContentItem"], "WFWorkflowOutputContentItemClasses": [],
     "WFWorkflowActions": [{"WFWorkflowActionIdentifier": "is.workflow.actions.gettext", "WFWorkflowActionParameters": {"WFTextActionText": "Hallo"}}]}
plistlib.dump(d, open("u.shortcut", "wb"), fmt=plistlib.FMT_BINARY)
try:
    r = subprocess.run(["shortcuts", "sign", "--mode", "anyone", "--input", "u.shortcut", "--output", "s.shortcut"], capture_output=True, text=True, timeout=90)
    melde("signieren", f"code={r.returncode} datei={os.path.exists('s.shortcut') and os.path.getsize('s.shortcut')} {r.stdout[-800:]} {r.stderr[-1500:]}")
except Exception as e: melde("signieren", repr(e))
pfade = glob.glob("/System/Library/PrivateFrameworks/WorkflowKit.framework/**/WFActions*.plist", recursive=True)
melde("pfade", str(pfade))
if pfade:
    a = plistlib.load(open(pfade[0], "rb"))
    melde("kennungen", " ".join(k for k in a if any(w in k.lower() for w in ("remind", "clipboard", "text.split", "repeat", "additem", "format.date", "date"))))
    for k, v in a.items():
        if "remind" in k.lower(): melde(k[-40:], str({x: v[x] for x in v if x in ("ActionClass", "Parameters", "Input", "Output")}))
