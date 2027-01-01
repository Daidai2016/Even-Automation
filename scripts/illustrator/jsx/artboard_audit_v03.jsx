#target illustrator
// 画板信息检查 V03 · 只读开发版，真机待验证 · 仅手动运行，授权待核。
// 仅把宿主数据转为普通数值。所有检查均在内存完成。
(function () {
    var EPS = 0.0000001; // mm, floating-point noise only

    function requireValue(ok, message) {
        if (!ok) { throw new Error(message); }
    }

    function trim(text) {
        return String(text).replace(/^\s+|\s+$/g, "");
    }

    function number(text, label, zero) {
        text = trim(text);
        var n = Number(text);
        requireValue(/^[0-9]+(\.[0-9]+)?$/.test(text) && isFinite(n) &&
            n <= 1000000000 && (zero && n === 0 || n >= 0.000001),
            label + "须为" + (zero ? "非负" : "正") + "十进制数（小数点用 .）。");
        return n;
    }

    function scale(text) {
        text = trim(text).replace(/：/g, ":");
        if (text === "" || text === "?") { return null; }
        var pair = text.split(":");
        requireValue(pair.length === 2, "比例须写成 1:10 或 2:3。");
        var a = number(pair[0], "比例前项", false);
        var b = number(pair[1], "比例后项", false);
        return {label: trim(pair[0]) + ":" + trim(pair[1]), factor: b / a};
    }

    function range(mode, spec, total, active) {
        var selected = {}, result = [], pieces, match, i, j, first, last;
        requireValue(total > 0, "文档中没有画板。");
        if (mode === 1) {
            requireValue(active >= 0 && active < total && active === Math.floor(active), "当前画板不可用。");
            return [active + 1];
        }
        requireValue(mode === 0 || mode === 2, "检查范围无效。");
        if (mode === 2) {
            pieces = String(spec).replace(/，/g, ",").split(",");
            for (i = 0; i < pieces.length; i++) {
                match = /^\s*([0-9]+)(?:\s*-\s*([0-9]+))?\s*$/.exec(pieces[i]);
                requireValue(match, "编号须为 1,3,5-8 这样的整数或区间。");
                first = Number(match[1]);
                last = match[2] ? Number(match[2]) : first;
                requireValue(first >= 1 && first <= last && last <= total,
                    "编号应在 1 到 " + total + " 之间，区间不可倒排。");
                for (j = first; j <= last; j++) { selected[j] = true; }
            }
        }
        for (i = 1; i <= total; i++) {
            if (mode === 0 || selected[i]) { result.push(i); }
        }
        return result;
    }

    // 每个输入单位对应的毫米数。ExtendScript 中避免串联条件运算符。
    function unitFactor(unit) {
        if (unit === "mm") { return 1; }
        if (unit === "cm") { return 10; }
        if (unit === "m") { return 1000; }
        return 0;
    }

    function options(raw) {
        var unit = raw.unit, multiple = unitFactor(unit);
        requireValue(multiple, "请选择 mm、cm 或 m。");
        var opt = {unit: unit, multiple: multiple, ratio: scale(raw.scale), target: null};
        if (raw.compare) {
            requireValue(opt.ratio, "核对成品尺寸前请明确制作比例。");
            opt.target = {
                w: number(raw.width, "目标宽", false) * multiple,
                h: number(raw.height, "目标高", false) * multiple,
                t: number(raw.tolerance, "每边容差", true) * multiple
            };
        }
        return opt;
    }

    function dimension(n, mmPerUnit) {
        if (n === null) { return "?"; }
        var v = n / mmPerUnit;
        requireValue(isFinite(v) && v >= 0.000001 && v <= 1000000000,
            "尺寸超出报告精度范围，请检查比例或换用其他单位。");
        return v.toFixed(6).replace(/0+$/, "").replace(/\.$/, "");
    }

    function escapeName(value) {
        return String(value).replace(/\\/g, "\\\\").replace(/\t/g, "\\t")
            .replace(/\r/g, "\\r").replace(/\n/g, "\\n")
            .replace(/[\x00-\x1f\u2028\u2029]/g, function (c) {
                return "\\u" + ("000" + c.charCodeAt(0).toString(16)).slice(-4);
            });
    }

    function direction(w, h) {
        if (Math.abs(w - h) <= EPS) { return "方"; }
        if (w > h) { return "横"; }
        return "竖";
    }

    function size(rect, factor) {
        var i;
        if (!rect || rect.length !== 4) { return null; }
        for (i = 0; i < 4; i++) {
            if (typeof rect[i] !== "number" || !isFinite(rect[i])) { return null; }
        }
        var w = Math.abs(rect[2] - rect[0]) * factor * 25.4 / 72;
        var h = Math.abs(rect[3] - rect[1]) * factor * 25.4 / 72;
        return w > 0 && h > 0 && isFinite(w) && isFinite(h) ? {w:w, h:h} : null;
    }

    function inspect(doc, raw) {
        var opt = options(raw), boards = doc.artboards, n = boards.length;
        var ids = range(raw.mode, raw.spec, n, raw.mode === 1 ? boards.getActiveArtboardIndex() : 0);
        var factor = doc.scaleFactor, missing = typeof factor === "undefined";
        if (missing) {
            requireValue(raw.normalCanvas === true, "宿主未提供画布倍率。请先核实并勾选普通画布，大画布请停止。");
            factor = 1;
        }
        requireValue(typeof factor === "number" && isFinite(factor) && factor > 0,
            "无法确认画布倍率，请在 Illustrator 中核对。");
        var counts = {}, names = [], rows = [], warnings = 0, t = opt.target;
        var i, id, name, key, rect, s, w, h, aw, ah, flags, dir, row;
        var lines = ["ARTBOARD-AUDIT/1", "unit=" + opt.unit,
            "scale=" + (opt.ratio ? opt.ratio.label : "?"), "count=" + ids.length,
            "index\tname\twidth\theight\tactualW\tactualH"];
        // 全文档统计重名，包括范围外画板。只对选定画板读取几何数据。
        for (i = 0; i < n; i++) {
            name = String(boards[i].name);
            names.push(name);
            key = "$" + trim(name).toLowerCase();
            counts[key] = (counts[key] || 0) + 1;
        }
        for (i = 0; i < ids.length; i++) {
            id = ids[i];
            name = names[id - 1];
            flags = [];
            if (!trim(name)) { flags.push("空白名"); }
            if (counts["$" + trim(name).toLowerCase()] > 1) { flags.push("全文档重名"); }
            if (/[\\\/:*?"<>|\x00-\x1f]|[. ]$/.test(name) ||
                    /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i.test(trim(name))) {
                flags.push("文件名风险");
            }
            rect = boards[id - 1].artboardRect;
            s = size(rect, factor);
            w = h = aw = ah = null;
            dir = "?";
            if (!s) {
                flags.push("尺寸异常");
            } else {
                w = s.w;
                h = s.h;
                dir = direction(w, h);
                if (opt.ratio) {
                    aw = w * opt.ratio.factor;
                    ah = h * opt.ratio.factor;
                    if (t) {
                        if (Math.abs(aw - t.w) > t.t + EPS) { flags.push("宽不符"); }
                        if (Math.abs(ah - t.h) > t.t + EPS) { flags.push("高不符"); }
                        if (dir !== direction(t.w, t.h)) { flags.push("方向不符"); }
                    }
                } else {
                    flags.push("比例待定");
                }
            }
            if (flags.length) { warnings++; }
            row = [id, escapeName(name), dimension(w, opt.multiple), dimension(h, opt.multiple),
                dimension(aw, opt.multiple), dimension(ah, opt.multiple)];
            lines.push(row.join("\t"));
            rows.push({fields:row, direction:dir, flags:flags});
        }
        return {rows:rows, warnings:warnings, report:lines.join("\n"), missing:missing,
            unit:opt.unit, compared:!!t, ratio:opt.ratio ? opt.ratio.label : "待定"};
    }

    // 只缩短表格预览，报告、重名统计和风险检查仍使用完整名称。
    function previewName(name) {
        if (!trim(name)) { return "（空白）"; }
        if (name.length <= 9) { return name; }
        // 预览沿用九个码元的列宽预算。编号较长时优先展示末五位。
        var keep = 4;
        if (/[0-9]{5}$/.test(name)) { keep = 5; }
        var prefix = name.slice(0, 8 - keep);
        var suffix = name.slice(-keep);
        // 截断处若只剩代理对的一半，向内收缩一位。
        prefix = prefix.replace(/[\uD800-\uDBFF]$/, "");
        suffix = suffix.replace(/^[\uDC00-\uDFFF]/, "");
        return prefix + "…" + suffix;
    }

    function reportDialog(result) {
        var dialog = new Window("dialog", "画板报告 · ARTBOARD-AUDIT/1");
        dialog.orientation = "column";
        dialog.alignChildren = "fill";
        dialog.add("statictext", undefined, "画板名称可能含客户信息。请先脱敏，再手动全选复制。");
        var box = dialog.add("edittext", undefined, result.report,
            {multiline:true, scrolling:true, readonly:true, wantReturn:true});
        box.preferredSize = [660, 330];
        dialog.add("statictext", undefined, "对单时请另附订单和容差。");
        dialog.add("button", undefined, "关闭", {name:"cancel"});
        dialog.show();
    }

    function main() {
        if (!app.documents.length) {
            alert("请先打开 Illustrator 测试文档。");
            return;
        }
        var doc = app.activeDocument;
        var win = new Window("dialog", "画板信息检查  V03  ·  只读");
        win.orientation = "column";
        win.alignChildren = "fill";
        win.spacing = 10;
        win.margins = 16;
        win.add("statictext", undefined, doc.name + "   /   " + doc.artboards.length + " 个画板");
        var scope = win.add("group");
        scope.add("statictext", undefined, "检查范围");
        var mode = scope.add("dropdownlist", undefined, ["全部画板", "当前画板", "指定编号"]);
        mode.selection = 0;
        var spec = scope.add("edittext", undefined, "");
        spec.characters = 18;
        scope.add("statictext", undefined, "例如 1,3,5-8");
        var line = win.add("group");
        line.add("statictext", undefined, "制作比例");
        var ratio = line.add("dropdownlist", undefined, ["比例待定", "1:1", "1:2", "1:5", "1:10", "自定义"]);
        ratio.selection = 0;
        var custom = line.add("edittext", undefined, "");
        custom.characters = 9;
        line.add("statictext", undefined, "设计 : 成品     单位");
        var unit = line.add("dropdownlist", undefined, ["mm", "cm", "m"]);
        unit.selection = 0;
        var normal = null;
        if (typeof doc.scaleFactor === "undefined") {
            normal = win.add("checkbox", undefined, "已确认是普通画布（宿主未提供倍率，大画布请停止）");
        }
        win.add("statictext", undefined, "所选画板共用同一目标，不同规格请分组检查。宽、高、容差均按当前单位填写。");
        var target = win.add("group");
        var compare = target.add("checkbox", undefined, "按统一成品尺寸核对");
        target.add("statictext", undefined, "宽");
        var width = target.add("edittext", undefined, "");
        width.characters = 9;
        target.add("statictext", undefined, "高");
        var height = target.add("edittext", undefined, "");
        height.characters = 9;
        target.add("statictext", undefined, "容差 ±");
        var tolerance = target.add("edittext", undefined, "0");
        tolerance.characters = 7;
        win.add("statictext", undefined, "不同比例请分组核对。长名称仅在列表中省略中间部分，请按编号查看报告全名。");
        var table = win.add("listbox", undefined, [], {numberOfColumns:6, showHeaders:true,
            columnTitles:["编号", "画板名", "设计宽 × 高", "成品宽 × 高", "方向", "检查提示"],
            columnWidths:[44, 130, 150, 150, 44, 220]});
        table.preferredSize = [780, 228];
        var summary = win.add("statictext", undefined, "");
        summary.characters = 76;
        var buttons = win.add("group");
        buttons.alignment = "right";
        var run = buttons.add("button", undefined, "重新检查");
        var view = buttons.add("button", undefined, "查看报告");
        buttons.add("button", undefined, "关闭", {name:"cancel"});
        var latest = null;
        function invalidate() {
            latest = null;
            view.enabled = false;
            table.removeAll();
            summary.text = "条件已变更，请重新检查。";
            spec.enabled = mode.selection.index === 2;
            custom.enabled = ratio.selection.index === 5;
            width.enabled = height.enabled = tolerance.enabled = compare.value;
        }
        function refresh() {
            invalidate();
            try {
                var chosen = ratio.selection.index, scaleText = ratio.selection.text;
                if (chosen === 0) {
                    scaleText = "?";
                } else if (chosen === 5) {
                    scaleText = trim(custom.text);
                    requireValue(scaleText && scaleText !== "?", "请输入自定义比例，例如 2:3。");
                }
                var result = inspect(doc, {
                    mode:mode.selection.index, spec:spec.text, unit:unit.selection.text,
                    scale:scaleText,
                    normalCanvas:normal && normal.value, compare:compare.value,
                    width:width.text, height:height.text, tolerance:tolerance.text
                });
                var i, r, f, item;
                for (i = 0; i < result.rows.length; i++) {
                    r = result.rows[i];
                    f = r.fields;
                    item = table.add("item", String(f[0]));
                    item.subItems[0].text = previewName(f[1]);
                    item.subItems[1].text = f[2] + " × " + f[3];
                    if (chosen === 0) {
                        item.subItems[2].text = "比例待定";
                    } else {
                        item.subItems[2].text = f[4] + " × " + f[5];
                    }
                    item.subItems[3].text = r.direction;
                    var hint = "未对单";
                    if (result.compared) { hint = "尺寸符合"; }
                    if (r.flags.length) { hint = r.flags.join(" / "); }
                    item.subItems[4].text = hint;
                }
                summary.text = "共 " + result.rows.length + " 个画板，" + result.warnings +
                    " 个需核对    ·    " + result.unit + "    ·    比例 " + result.ratio +
                    (result.compared ? "    ·    已比较尺寸" : "    ·    未比较订单");
                latest = result;
                view.enabled = true;
            } catch (err) {
                invalidate();
                summary.text = err.message || String(err);
            }
        }
        mode.onChange = ratio.onChange = invalidate;
        unit.onChange = function () {
            width.text = height.text = "";
            tolerance.text = "0";
            invalidate();
            summary.text = "切换单位后宽高已清空，容差归零。请重新输入目标和容差，再检查。";
        };
        spec.onChanging = custom.onChanging = width.onChanging = height.onChanging = tolerance.onChanging = invalidate;
        compare.onClick = invalidate;
        if (normal) { normal.onClick = invalidate; }
        run.onClick = refresh;
        view.onClick = function () { if (latest) { reportDialog(latest); } };
        refresh();
        win.show();
    }

    try { main(); } catch (err) { alert("检查已中止。 " + (err.message || String(err))); }
}());
