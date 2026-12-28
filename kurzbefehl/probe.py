import plistlib, subprocess, glob, os
def melde(t, s): print(f"::notice title={t}::" + s.replace("%", "%25").replace("\n", "%0A")[:3800], flush=True)
# Derselbe Ablauf wie in der Anleitung der App. Kennungen aus dem Gedächtnis: vor der Ausgabe an Nutzer mit den Meldungen unten abgleichen!
MARKE = "\U0001FAB4"
def aus(uid, name): return {"Type": "ActionOutput", "OutputUUID": uid, "OutputName": name}
def feld(x): return {"Value": x, "WFSerializationType": "WFTextTokenAttachment"}
def text(x): return {"Value": {"string": "\ufffc", "attachmentsByRange": {"{0, 1}": x}}, "WFSerializationType": "WFTextTokenString"}
def akt(name, **p): return {"WFWorkflowActionIdentifier": "is.workflow.actions." + name, "WFWorkflowActionParameters": p}
U = {n: f"5B1D0C00-0000-4000-8000-00000000000{i}" for i, n in enumerate(("suche", "treffer", "schleife", "teile", "zeit", "datum", "titel", "ende"))}
AKTIONEN = [
    akt("filter.reminders", UUID=U["suche"], WFContentItemFilter={"WFSerializationType": "WFContentPredicateTableTemplate", "Value": {
        "WFActionParameterFilterPrefix": 1, "WFContentPredicateBoundedDate": False,
        "WFActionParameterFilterTemplates": [{"Operator": 99, "Property": "Title", "Removable": True, "Values": {"String": MARKE, "Unit": 4}}]}}),
    akt("removereminders", WFInputReminders=feld(aus(U["suche"], "Reminders"))),
    akt("text.match", UUID=U["treffer"], WFMatchTextPattern=MARKE + ".*", text=text({"Type": "ExtensionInput"})),
    akt("repeat.each", GroupingIdentifier=U["schleife"], WFControlFlowMode=0, WFInput=feld(aus(U["treffer"], "Matches"))),
    akt("text.split", UUID=U["teile"], WFTextSeparator="Custom", WFTextCustomSeparator="|", text=feld({"Type": "Variable", "VariableName": "Repeat Item"})),
    akt("getitemfromlist", UUID=U["zeit"], WFItemSpecifier="Last Item", WFInput=feld(aus(U["teile"], "Split Text"))),
    akt("detect.date", UUID=U["datum"], WFInput=feld(aus(U["zeit"], "Item from List"))),
    akt("getitemfromlist", UUID=U["titel"], WFItemSpecifier="First Item", WFInput=feld(aus(U["teile"], "Split Text"))),
    akt("addnewreminder", WFCalendarItemTitle=text(aus(U["titel"], "Item from List")), WFAlertEnabled="Alert", WFAlertCondition="At Time", WFAlertCustomTime=text(aus(U["datum"], "Dates"))),
    akt("repeat.each", GroupingIdentifier=U["schleife"], UUID=U["ende"], WFControlFlowMode=2),
]
d = {"WFWorkflowMinimumClientVersion": 900, "WFWorkflowMinimumClientVersionString": "900", "WFWorkflowClientVersion": "2605.0.5",
     "WFWorkflowIcon": {"WFWorkflowIconStartColor": 4292093695, "WFWorkflowIconGlyphNumber": 59511}, "WFWorkflowImportQuestions": [],
     "WFWorkflowTypes": [], "WFWorkflowInputContentItemClasses": ["WFStringContentItem"], "WFWorkflowOutputContentItemClasses": [],
     "WFWorkflowActions": AKTIONEN}
plistlib.dump(d, open("u.shortcut", "wb"), fmt=plistlib.FMT_BINARY)
try:
    r = subprocess.run(["shortcuts", "sign", "--mode", "anyone", "--input", "u.shortcut", "--output", "Plant-Daddy.shortcut"], capture_output=True, text=True, timeout=90)
    melde("signieren", f"code={r.returncode} datei={os.path.exists('Plant-Daddy.shortcut') and os.path.getsize('Plant-Daddy.shortcut')} {r.stdout[-800:]} {r.stderr[-1500:]}")
except Exception as e: melde("signieren", repr(e))
pfade = glob.glob("/System/Library/PrivateFrameworks/WorkflowKit.framework/**/WFActions*.plist", recursive=True)
melde("pfade", str(pfade))
if pfade:
    a = plistlib.load(open(pfade[0], "rb"))
    melde("kennungen", " ".join(k for k in a if any(w in k.lower() for w in ("remind", "clipboard", "text.split", "text.match", "getitem", "repeat", "additem", "format.date", "date"))))
    for k, v in a.items():
        if "remind" in k.lower(): melde(k[-40:], str({x: v[x] for x in v if x in ("ActionClass", "Parameters", "Input", "Output")}))
