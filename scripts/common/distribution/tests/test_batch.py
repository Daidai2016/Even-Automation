"""V33 dry runs. Extract only fingerprinted functions and supply in-memory host objects."""
import shutil
import subprocess
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import candidate as kit
from profiles import photoshop, photoshop_batch


class Batch(unittest.TestCase):
    def setUp(self):
        _, items = kit.load()
        self.item = items[photoshop.BATCH]
        self.raw = kit.inputs(self.item["sourceCommit"], {"inputs": self.item["reviewInputs"]})[self.item["entry"]]

    def test_audit_only(self):
        result = photoshop.audit_batch(self.item, kit.require, kit.inputs, kit.template)
        self.assertEqual(result["mode"], "audit-only")
        self.assertFalse(result["hostTested"])
        with self.assertRaises(ValueError):
            photoshop_batch.inspect(self.raw + b" ", kit.require)
        with self.assertRaises(ValueError):
            photoshop.audit_batch(dict(self.item, status="preview"), kit.require, kit.inputs, kit.template)

    def simulate(self, body):
        if not shutil.which("node"):
            self.skipTest("内存模拟需要已有的 Node.js")
        photoshop_batch.inspect(self.raw, kit.require)
        text = self.raw.decode("utf-8-sig")
        def fn(name):
            start = text.index("function " + name + "(")
            return text[start:text.index("\n}", start) + 2] + "\n"
        funcs = "".join(fn(x) for x in ("v27PrepareOpenDocuments", "v27CleanupMemory",
                         "v27OutputExtension", "v27GetProductionFiles", "versionedFile",
                         "v27SaveProductionFile", "v27RunSafely"))
        # Stop after the two real loops, before report delivery and UI.
        funcs += text[text.index("function runV27()"):text.index("    v27RetryUnclosedDocuments(unclosedDocs,")] + "}\n"
        mocks = """
const assert=require("assert"), ops=[], v27RuntimeState={}, $={}, DialogModes={NO:0,ALL:1},
  SaveOptions={DONOTSAVECHANGES:"discard"}, ResampleMethod={NONE:0}, PurgeTarget={ALLCACHES:1},
  Extension={}, FormatOptions={}, TIFFEncoding={}, ByteOrder={IBM:1};
function JPEGSaveOptions(){}
function TiffSaveOptions(){}
const alert=()=>{}, v28InspectEnvironment=()=>({}), v28ValidateEnvironment=()=>true,
 v27ErrorText=String,v27AddAnomaly=(list,type)=>list.push(type), v27DateStamp=()=>"day",
 v28WriteRunLogSafely=()=>({file:{}}),v27ProjectName=()=>"project",v27SanitizeFilePart=String,
 v27DecodeName=String,decodeFileName=f=>f.name,v28JoinPath=(p,n)=>n,
 v27NormalizeICC=String,getICCProfile=()=>"ICC",getColorMode=()=>"RGB",
 v32OutputSizeCM=()=>({width:1,height:2}),v27BaseName=n=>n.split(".")[0],
 v27TryCloseDocument=d=>{if(d)d.close()}, v27CheckWritableFolder=()=>writable;
let writable=true, folders=[], images=[], fatal=false;
function selectFolder(){return folders.shift()}
function Folder(){this.exists=true}
function File(n){this.name=n;this.exists=false}
function prepare(names){
  folders=[{name:"trial",getFiles:f=>names.map(n=>new File(n)).filter(f)},{}];
}
function updateProgress(){if(fatal)throw Error("interrupt")}
const app={displayDialogs:7,documents:[],purge:x=>ops.push("purge"),
 open:f=>{
   if(f.name==="bad.jpg")throw Error("broken");
   return {resolution:300,close:()=>{},resizeImage:(w,h,d,r)=>{assert.equal(d,30);assert.equal(r,0)},
    saveAs:(out,options,copy)=>{
      assert(copy && options.embedColorProfile);
      if(out.name.endsWith(".jpg"))assert.equal(options.quality,12);
      else assert(options.transparency && !options.layers);
      out.exists=true;out.length=4;images.push(out.name)
    }};
 }};
function doc(id,fail){
 return {name:id,save(){ops.push("save"+id);if(fail==="save")throw Error()},
 close(mode){assert.equal(mode,"discard");ops.push("close"+id);if(fail==="close")throw Error()}}
}
"""
        subprocess.run(["node", "-"], input=(mocks + funcs + body).encode(), check=True, timeout=10)

    def test_preflight_stops_before_documents(self):
        self.simulate("""
app.documents=[doc("A")];
runV27();
prepare(["a.jpg"]);folders.pop();runV27();
prepare(["ignore.txt"]);runV27();
prepare(["a.jpg"]);writable=false;runV27();
assert.deepStrictEqual(ops,[]);assert(!v27RuntimeState.batchStarted);
""")

    def test_save_and_close_order_and_failure(self):
        self.simulate("""
app.documents=[doc("A"),doc("B","save")];
assert(!v27PrepareOpenDocuments());
assert.deepStrictEqual(ops,["saveA","saveB"]);ops.length=0;
app.documents=[doc("A","close"),doc("B")];
assert(!v27PrepareOpenDocuments());
assert.deepStrictEqual(ops,["saveA","saveB","closeB","closeA"]);
assert.equal(app.displayDialogs,7);
""")

    def test_mixed_corrupt_and_cache(self):
        self.simulate("""
prepare(["a.jpg","bad.jpg","c.tiff","readme.txt","._skip.jpg"]);
runV27();
assert.equal(v27RuntimeState.scannedCount,3); assert.equal(v27RuntimeState.successCount,2);
assert(v27RuntimeState.anomalies.length>=2);
assert.deepStrictEqual(images,["a_定稿.jpg","c_定稿.tif"]);
assert.deepStrictEqual(ops,["purge","purge"]);
assert.equal(app.displayDialogs,7);
""")

    def test_output_conflict_and_partial_cleanup(self):
        self.simulate("""
let prior={exists:true};assert.throws(()=>v27SaveProductionFile({},prior,".jpg"));
let partial={exists:false,remove(){this.exists=false;return true}};
assert.throws(()=>v27SaveProductionFile({saveAs:f=>{f.exists=true;throw Error()}},partial,".jpg"));
assert.equal(partial.exists,false);assert.equal(prior.exists,true);
""")

    def test_fatal_cleanup(self):
        self.simulate("""
prepare(["a.jpg"]);fatal=true;
updateProgress=()=>{app.documents=[{}]; app.activeDocument={close(mode){
 assert.equal(mode,"discard");ops.push("fatal-close");app.documents.pop()}};
 throw Error("fatal")};
v27RunSafely();
assert(ops.includes("fatal-close"));assert.equal(app.displayDialogs,7);
""")
