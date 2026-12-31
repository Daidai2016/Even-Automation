// Development tests only. Run with Node, no packages or Illustrator required.
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const cases = require("./cases.json");
const filename = path.resolve(__dirname, "../../jsx/artboard_audit_v01.jsx");
const jsx = fs.readFileSync(filename, "utf8").replace(/^#target illustrator\r?\n/, "");
assert(!jsx.includes("#target"));
const entry = "try { main(); }";
assert.equal(jsx.split(entry).length, 2);
const api = {};
vm.runInNewContext(jsx.replace(entry, "try { api.inspect = inspect; api.range = range; }"), {api}, {timeout:2000});
let count = 0;
function check(name, fn) {
    try { fn(); count++; }
    catch (e) { console.error(name); throw e; }
}
const pt = mm => mm * 72 / 25.4;
function mock(boards, factor = 1, active = 0) {
    const artboards = boards.map(([name, w, h]) => Object.freeze({
        name, artboardRect:Object.freeze([-6, 4, pt(w)-6, 4-pt(h)])
    }));
    artboards.getActiveArtboardIndex = () => active;
    return Object.freeze({name:"模拟文档.ai", artboards:Object.freeze(artboards), scaleFactor:factor});
}
function run(settings = {}) {
    const opts = Object.assign({mode:0, unit:"mm", scale:"1:1", boards:[["首张",80,200]]}, settings);
    return api.inspect(mock(opts.boards, opts.factor), opts);
}
for (const [name, mode, spec, active, expected] of cases.ranges) {
    check("范围 " + name, () => {
        const select = () => Array.from(api.range(mode, spec, 8, active));
        if (expected) assert.deepEqual(select(), expected);
        else assert.throws(select, /编号/);
    });
}
for (const [unit, scale, factor, w, aw] of cases.conversion) {
    check([unit, scale, factor].join(" "), () => {
        const row = run({unit, scale, factor}).rows[0];
        assert.deepEqual(Array.from(row.fields.slice(2), Number), [w, w*2.5, aw, aw*2.5]);
        assert.equal(row.direction, "竖");
    });
}
for (const [one, other, flag] of cases.names) {
    check("名称 " + one, () => {
        const result = run({mode:1, boards:[[one,10,20],[other,20,40]]});
        assert.equal(result.rows.length, 1);
        if (flag) assert(result.rows[0].flags.includes(flag));
        else assert.equal(result.warnings, 0);
    });
}
const generated = [];
for (const fixture of cases.reports) {
    check("报告 " + fixture.id, () => {
        const tsv = run(fixture).report;
        assert.equal(tsv, fixture.tsv);
        generated.push({id:fixture.id, tsv});
    });
}
const target = {compare:true, width:"800", height:"2000", tolerance:"2", scale:"1:10"};
check("容差边界", () => assert.equal(run({...target,width:"802"}).warnings, 0));
check("未取整比较", () => {
    const row = run({...target, boards:[["差值",80.20001,200]]}).rows[0];
    assert.deepEqual(Array.from(row.flags), ["宽不符"]);
});
check("方向相反", () => {
    const row = run({...target, boards:[["转向",200,80]]}).rows[0];
    assert.deepEqual(Array.from(row.flags), ["宽不符","高不符","方向不符"]);
});
check("容差与目标使用同一单位", () => {
    assert.equal(run({...target,unit:"cm",width:"80.1",height:"200",tolerance:"0.1"}).warnings, 0);
});
check("损坏矩形", () => assert.equal(run({boards:[["X",NaN,20]]}).rows[0].flags[0],"尺寸异常"));
check("比例待定", () => assert.equal(run({scale:"?"}).rows[0].flags[0], "比例待定"));
for (const bad of [{scale:"1:0"},{scale:"1.2.3:2"},{scale:"2:-2"},{scale:"1:1:1"},
    {unit:"px"},{factor:0},{factor:NaN},{...target,scale:"?"},{...target,width:""},
    {...target,height:"0"},{...target,tolerance:"-1"},{...target,width:"2e3"}]) {
    check("拒绝 " + JSON.stringify(bad), () => assert.throws(() => run(bad)));
}
check("限制宿主读取和写入", () => {
    const calls = [];
    function guard(item, keys) {
        return new Proxy(item, {
            get(obj,key) { calls.push(key); assert(keys.includes(key), String(key)); return obj[key]; },
            set() { throw Error("尝试写入宿主"); }
        });
    }
    const boards = guard([guard({name:"A",artboardRect:[0,1,2,0]},["name","artboardRect"]),
        guard({name:"B"},["name"])],["length","0","1"]);
    const doc = guard({artboards:boards,scaleFactor:1},["artboards","scaleFactor"]);
    api.inspect(doc, {unit:"mm",mode:2,spec:"1",scale:"1:1"});
    assert.equal(calls.filter(key => key === "artboardRect").length, 1);
});
check("静态副作用边界", () => {
    assert(!/\b(?:File|Folder|Socket|BridgeTalk|system|eval|evalFile|executeMenuCommand|setActiveArtboardIndex|saveAs|save|exportFile|close|undo)\s*\(|#include|\.selection\s*=\s*null/.test(jsx));
    assert(!/\b(?:const|let|class)\s+\w+|=>|\.forEach\(|\.map\(|\.includes\(/.test(jsx));
});

// Exercise the real entry and callbacks against a tiny ScriptUI stand-in.
function dialog(doc) {
    const alerts = [], windows = [], controls = [];
    function widget(type, value) {
        const item = {type, text:value || "", value:false, enabled:true,
            items:[], subItems:Array.from({length:5}, () => ({})), show(){},
            removeAll(){ this.items.length = 0; },
            add(kind, bounds, label) {
                const child = widget(kind, label);
                this.items.push(child);
                return child;
            }
        };
        if (type === "dropdownlist") {
            let index = 0;
            Object.defineProperty(item, "selection", {
                get:() => ({index, text:value[index]}), set(n){ index = n; }
            });
        }
        controls.push(item);
        return item;
    }
    function Window(kind, title) {
        const w = widget(kind,title);
        windows.push(w);
        return w;
    }
    vm.runInNewContext(jsx, {app:Object.freeze({documents:doc ? [doc] : [],activeDocument:doc}),
        Window, alert:m => alerts.push(m)}, {timeout:2000});
    return {windows,alerts, get:t => controls.filter(c => c.type === t)};
}
check("无文档", () => assert.match(dialog(null).alerts[0], /打开/));
check("取消不改原件", () => {
    const doc = mock([["左",80,200],["右",80,190]], 1, 1);
    const before = JSON.stringify(doc);
    const ui = dialog(doc);
    assert.equal(ui.alerts.length,0);
    assert.equal(ui.windows.length,1);
    assert.equal(ui.get("listbox")[0].items.length,2);
    assert.equal(JSON.stringify(doc),before);
});
check("参数改变后禁止复制旧报告", () => {
    const ui = dialog(mock([["左",80,200],["右",80,190]], 1, 1));
    const [refresh, view] = ui.get("button");
    const [mode, ratio] = ui.get("dropdownlist");
    mode.selection = 1;
    mode.onChange();
    assert.equal(view.enabled,false);
    ratio.selection = 4;
    ratio.onChange();
    refresh.onClick();
    assert(view.enabled);
    view.onClick();
    assert.equal(ui.windows.length,2);
    const edits = ui.get("edittext");
    assert(edits[edits.length-1].text.endsWith("2\t右\t80\t190\t800\t1900"));
});
check("无倍率须确认普通画布", () => {
    const ui = dialog({artboards:mock([["A",30,60]]).artboards, name:"x"});
    const [refresh, view] = ui.get("button");
    assert(!view.enabled);
    ui.get("checkbox")[0].value = true;
    refresh.onClick();
    assert(view.enabled);
});
check("非法范围禁用报告", () => {
    const ui = dialog(mock([["A",30,60]]));
    ui.get("dropdownlist")[0].selection = 2;
    ui.get("button")[0].onClick();
    assert(!ui.get("button")[1].enabled);
});
check("换单位清空旧容差和目标", () => {
    const ui = dialog(mock([["A",30,60]]));
    const unit = ui.get("dropdownlist")[2];
    const fields = ui.get("edittext");
    fields[2].text = "30";
    fields[3].text = "60";
    fields[4].text = "0.2";
    unit.selection = 1;
    unit.onChange();
    assert.deepEqual(fields.slice(2).map(x=>x.text), ["","","0"]);
    assert(!ui.get("button")[1].enabled);
});
check("自定义比例不能为空", () => {
    const ui = dialog(mock([["A",30,60]]));
    ui.get("dropdownlist")[1].selection = 5;
    ui.get("button")[0].onClick();
    assert(!ui.get("button")[1].enabled);
});
if (process.argv.includes("--reports")) process.stdout.write(JSON.stringify(generated));
else console.log("artboard-audit V01 | " + count + " checks passed | simulated host only");
