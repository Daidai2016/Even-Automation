// Development tests only. Run with Node, no packages or Illustrator required.
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const cases = require("./cases.json");
const args = process.argv.slice(2);
const version = args[0] === "--version" ? args.splice(0, 2)[1] : "02";
if (!["01", "02"].includes(version) || args.length > 1 ||
        (args.length && args[0] !== "--reports" && !(version === "02" && args[0] === "--probe"))) {
    throw Error("Usage: test-artboard-audit.js [--version 01|02] [--reports|--probe (02 only)]");
}
const filename = path.resolve(__dirname, "../../jsx/artboard_audit_v" + version + ".jsx");
const jsx = fs.readFileSync(filename, "utf8").replace(/^#target illustrator\r?\n/, "");
assert(!jsx.includes("#target"));
assert(jsx.includes("画板信息检查 V" + version + " ·"), "脚本版本与测试目标不符");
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
// Copy just the actual conversion helper to a standalone diagnostic. No document access.
function unitProbe() {
    const source = jsx.match(/^    function unitFactor\(unit\) \{[\s\S]*?^    \}/m);
    assert(source, "找不到 V02 单位函数");
    assert(!source[0].includes("?"), "单位分支不得使用条件运算符");
    return [
        "#target illustrator",
        "// V02 unit check only. Expected mm, cm, m, invalid = 1, 10, 1000, 0.",
        "(function () {", source[0],
        '    alert("V02 mm, cm, m, invalid = " + [unitFactor("mm"), unitFactor("cm"),',
        '        unitFactor("m"), unitFactor("px")].join(", "));',
        "}());", ""
    ].join("\n");
}

if (version === "02") {
    check("单位检查样例与 V02 源码一致", () => {
        const messages = [];
        vm.runInNewContext(unitProbe().replace(/^#target illustrator\n/, ""),
            {alert:message => messages.push(message)}, {timeout:2000});
        assert.deepEqual(messages, ["V02 mm, cm, m, invalid = 1, 10, 1000, 0"]);
    });
    check("避免 ExtendScript 连续或嵌套条件运算符", () => {
        const stripped = jsx.replace(/"(?:\\.|[^"\\])*"|\/\/[^\n]*|\/\^.*?\/[gi]*/g, "");
        assert(!/\s\?[^;]*\s\?/.test(stripped));
    });
    check("长名只缩短列表预览，报告保留全文及原编号", () => {
        const name = "1234567\uD83D\uDE00测试长名称";
        const ui = dialog(mock([[name,80,200],[name+"乙",80,200],["   ",50,50]]));
        const [,ratio] = ui.get("dropdownlist");
        ratio.selection = 1;
        ratio.onChange();
        const [refresh,view] = ui.get("button");
        refresh.onClick();
        const rows = ui.get("listbox")[0].items;
        assert.equal(rows[0].subItems[0].text,"1234567…");
        assert.equal(rows[0].subItems[4].text,"未对单");
        assert.equal(rows[2].subItems[0].text,"（空白）");
        view.onClick();
        const lines = ui.get("edittext").pop().text.split("\n");
        assert.equal(lines[5],"1\t"+name+"\t80\t200\t80\t200");
        assert.equal(lines[6],"2\t"+name+"乙\t80\t200\t80\t200");
    });
    check("长列表按完整名称识别重名和末尾风险", () => {
        const boards = Array.from({length:18}, (_,i) => ["展板练习同前缀长名称" + i,80,200]);
        boards[16][0] = boards[0][0];
        boards[17][0] += "?";
        const ui = dialog(mock(boards));
        const ratio = ui.get("dropdownlist")[1];
        ratio.selection = 1;
        ratio.onChange();
        const [refresh, view] = ui.get("button");
        refresh.onClick();
        const rows = ui.get("listbox")[0].items;
        assert.equal(rows.length,18);
        assert.equal(rows[0].subItems[0].text,rows[1].subItems[0].text);
        assert.deepEqual(rows.map(r=>r.subItems[4].text),
            ["重名", ...Array(15).fill("未对单"), "重名", "文件名风险"]);
        view.onClick();
        const lines = ui.get("edittext").pop().text.split("\n");
        assert.equal(lines[3],"count=18");
        assert.deepEqual(lines.slice(5),boards.map(([name],i)=>[i+1,name,80,200,80,200].join("\t")));
    });
    check("真实报告舍入前的画板坐标与容差", () => {
        const boards = [{name:"单板",artboardRect:[0,0,226.771653543306,-566.929133858268]}];
        const opts = {...target, mode:0, unit:"mm", scale:"1:1", width:"78", height:"200"};
        const doc = {artboards:boards,scaleFactor:1};
        assert.equal(api.inspect(doc,opts).warnings,0);
        assert.deepEqual(Array.from(api.inspect(doc,{...opts,width:"77.9"}).rows[0].flags),["宽不符"]);
    });
    check("大画布面板尺寸和制作比例各换算一次", () => {
        const doc = {artboards:[{name:"大画布",artboardRect:[0,pt(200),pt(800),0]}],scaleFactor:10};
        for (const [unit,w,h] of [["mm",8000,2000],["cm",800,200],["m",8,2]]) {
            for (const scale of [1,2]) {
                const result = api.inspect(doc,{mode:0,unit,scale:"1:"+scale});
                assert.deepEqual(Array.from(result.rows[0].fields.slice(2),Number),[w,h,w*scale,h*scale]);
            }
        }
    });
    for (const [unit,width,height,tolerance] of [["mm","800","2000","2"],
            ["cm","80","200","0.2"],["m","0.8","2","0.002"]]) {
        check("乱序去重与逐轴对单 " + unit, () => {
            const result = run({...target,unit,width,height,tolerance,boards:cases.reports[0].boards,
                mode:2,spec:"3,2,2"});
            assert.equal(result.warnings,1);
            assert.deepEqual(Array.from(result.rows, r=>[r.fields[0], ...r.flags]),[[2],[3,"高不符"]]);
        });
    }
    for (const [unit,n] of [["mm",1],["cm",10],["m",1000]]) {
        for (const [scale,multiplier] of [["?",null],["1:1",1],["1:2",2],["1:5",5],["1:10",10],["2:3",1.5]]) {
            check("界面及报告 " + unit + " " + scale, () => {
                const ui = dialog(mock([["板",80,200]]));
                const [,ratio,units] = ui.get("dropdownlist");
                const [refresh,view] = ui.get("button");
                ratio.selection = ["?","1:1","1:2","1:5","1:10","2:3"].indexOf(scale);
                ratio.onChange();
                if (scale === "2:3") ui.get("edittext")[1].text = scale;
                units.selection = ["mm","cm","m"].indexOf(unit);
                units.onChange();
                assert(!view.enabled);
                refresh.onClick();
                assert(view.enabled);
                view.onClick();
                const [w,h] = [80/n,200/n];
                const final = multiplier ? [80*multiplier/n,200*multiplier/n] : ["?","?"];
                const cols = ui.get("listbox")[0].items[0].subItems;
                assert.equal(cols[1].text,w+" × "+h);
                assert.equal(cols[2].text,final.join(" × "));
                const tsv = ui.get("edittext").pop().text;
                assert.equal(tsv,["ARTBOARD-AUDIT/1","unit="+unit,"scale="+scale,"count=1",
                    "index\tname\twidth\theight\tactualW\tactualH",[1,"板",w,h,...final].join("\t")].join("\n"));
            });
        }
    }
    check("方向与跨负坐标的绝对尺寸", () => {
        const result = run({boards:[["横",120,80],["竖",80,120],["方",100,100]]});
        assert.deepEqual(Array.from(result.rows,r=>[r.direction,...r.fields.slice(2,4)]),
            [["横","120","80"],["竖","80","120"],["方","100","100"]]);
    });
    check("非法倍率不能用普通画布勾选绕过", () => {
        for (const factor of [null,0,-1,NaN,Infinity,"10"]) {
            assert.throws(()=>run({factor,normalCanvas:true}), /倍率/);
        }
    });
    check("零容差与未取整的微小偏差", () => {
        const order = {...target,width:"800",tolerance:"0"};
        assert.equal(run(order).warnings,0);
        const r = run({...order,boards:[["微差",80.00000003,200]]}).rows[0];
        assert.equal(r.fields[4],"800");
        assert.deepEqual(Array.from(r.flags),["宽不符"]);
    });
}
if (args[0] === "--reports") process.stdout.write(JSON.stringify(generated));
else if (args[0] === "--probe") process.stdout.write(unitProbe());
else console.log("artboard-audit V" + version + " | " + count + " checks passed | simulated host only");
