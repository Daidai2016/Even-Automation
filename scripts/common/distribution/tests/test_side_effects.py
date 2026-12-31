"""Optional JS mock exercises reviewed excerpts, never Photoshop, files or dialogs."""
from pathlib import Path
import shutil
import subprocess
import sys
import unittest

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import candidate as kit
from profiles import photoshop as ps


@unittest.skipUnless(shutil.which("node"), "可选模拟需要 Node.js")
class Effects(unittest.TestCase):
    def source(self, key, digest):
        commit, items = kit.load()
        item = items[key]
        inputs = item.get("reviewInputs", item.get("inputs"))
        raw = kit.inputs(item["sourceCommit"], {"inputs": inputs})[item["entry"]]
        self.assertEqual(kit.sha(raw), digest)
        return raw.decode("utf-8-sig")

    def simulate(self, code):
        subprocess.run(["node", "-"], input=code.encode("utf8"), timeout=10, check=True)

    def test_v25_cancel_outputs_and_errors(self):
        text = self.source(ps.SINGLE, "f844b1fe2d963c6a1ec52dff33a562fd22d277e7ac1eb4863fc021a9c2159ddf")
        dimensions = text[text.index("var sourcePPI ="):text.index("var pixels = v25PixelSize")]
        output = text[text.index("var existingOutputs ="):]
        self.simulate("""
const assert = require("assert");
function simulate(mode) {
  const ops=[], stop={}, exit=()=>{throw stop}, alert=()=>{}, confirmYN=()=>false;
  const outputFile={exists:mode==="overwrite",length:50}, reportFile={exists:false};
  const isJPG=mode!=="tiff", outputFormatName="test", activeDoc={
    resolution:mode==="low"?75:300,
    resizeImage:(w,h,p,r)=>{assert.equal(r,0);ops.push(p)},
    saveAs:(f,opt,copy)=>{
      assert(copy && opt.embedColorProfile);
      if (isJPG) assert.equal(opt.quality,12);
      else assert(opt.transparency && !opt.layers && opt.imageCompression===1);
      if(mode==="fail") throw Error("write");
      f.exists=true;ops.push("image");
    },
    close:mode=>{assert.equal(mode,"no");ops.push("close")}
  };
  const ResampleMethod={NONE:0}, SaveOptions={DONOTSAVECHANGES:"no"}, Extension={},
        FormatOptions={}, TIFFEncoding={TIFFLZW:1}, JPEGSaveOptions=function(){},
        TiffSaveOptions=function(){}, v20ErrorText=String, getChinaTime=()=>"",
        v20WriteReport=()=>{if(mode==="report")throw Error("report");ops.push("report")};
  const projectName="",orientation="",displayDPI=30,colorMode="",iccProfile="",outputName="";
  try {
""" + dimensions + """
    var finalSize=v25SizeText({width:3000,height:6000},outputPPI);
    assert.equal(finalSize,"254.0 × 508.0 cm");
""" + output + """
  } catch(e) { if (e!==stop) throw e; }
  return ops;
}
for (const mode of ["low","overwrite"]) assert.deepStrictEqual(simulate(mode),[]);
for (const mode of ["jpg","tiff"]) assert.deepStrictEqual(simulate(mode),[30,"image","report","close"]);
assert.deepStrictEqual(simulate("fail"),[30,300]);
assert.deepStrictEqual(simulate("report"),[30,"image"]);
""")

    def test_v33_filter_and_name_only(self):
        text = self.source(ps.BATCH, "76d62063845f8bdd441f8bab45ce6475c46061244b9d9c8a038fa53d7c4ade88")
        selection = text[text.index("function v27OutputExtension"):text.index("function v27PrepareOpenDocuments")]
        self.simulate("""
const assert=require("assert"), decodeFileName=f=>f.name, v28JoinPath=(p,n)=>n;
function File(n){this.name=n;this.exists=n==="A.jpg"}
""" + selection + """
const inputs=[new File("B.tiff"),new File("._x.jpg"),new File("A.jpg"),new File("c.txt"),{}];
const result=v27GetProductionFiles({getFiles:predicate=>inputs.filter(predicate)});
assert.deepStrictEqual(result.map(f=>f.name),["A.jpg","B.tiff"]);
assert.deepStrictEqual(result.map(v27OutputExtension),[".jpg",".tif"]);
assert.equal(versionedFile("","A",".jpg").name,"A_v02.jpg");
""")
