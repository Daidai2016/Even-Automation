"""Review the pinned V33 control flow without executing JSX or opening a document."""
import hashlib

DIGEST = "76d62063845f8bdd441f8bab45ce6475c46061244b9d9c8a038fa53d7c4ade88"


def inspect(raw, require):
    require(hashlib.sha256(raw).hexdigest() == DIGEST, "批处理源码与验收基线不符")
    text = raw.decode("utf-8-sig")
    start = text.index("function runV27()")
    for step in ("var inputFolder = selectFolder(", "var outputParent = selectFolder(",
                 "v27GetProductionFiles(inputFolder)", "if (files.length === 0)",
                 "if (!v27CheckWritableFolder(", "if (!v27PrepareOpenDocuments())",
                 "v27RuntimeState.batchStarted = true", "app.open(files[i])", "app.open(files[j])",
                 "doc.resolution / 10", "ResampleMethod.NONE", "v27SaveProductionFile(doc,",
                 "successRecords.push(", "function v27RunSafely()", "if (v27RuntimeState.batchStarted)",
                 "app.activeDocument.close(SaveOptions.DONOTSAVECHANGES)"):
        start = text.find(step, start)
        require(start >= 0, "批处理控制流程发生变化")
        start += len(step)
    return {"mode": "audit-only", "risk": "critical", "hostTested": False,
            "checks": ["source", "input-selection", "write-check", "save-before-close",
                       "scale", "output", "fatal-close", "cache-purge"]}
