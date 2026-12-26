"use strict";
var $ = function (s) { return document.querySelector(s); };
var DEMO = /[?&]demo\b/.test(location.search);
var KEY = "khata-v1";
var RIB = [["red", "Red", "#c5202f"], ["blue", "Blue", "#2f64c8"], ["green", "Green", "#1f8a56"], ["yellow", "Yellow", "#d99a00"], ["orange", "Orange", "#dd6a1a"], ["ink", "Ink", "#4a5670"]];
var S = { books: ["Personal", "Study", "Work"], notes: [], sort: "edited" };
var view = { kind: "all", name: "" }, tag = "", query = "", cur = null, reading = false, dirty = false, timer = 0;

/* ---------- storage ---------- */
function id() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function make(o) { var t = Date.now(); return Object.assign({ id: id(), title: "", text: "", book: S.books[0], color: "red", pinned: false, created: t, edited: t, binned: 0 }, o); }
function clean(n) {
  if (!n || typeof n !== "object") return null;
  var num = function (v) { return typeof v === "number" && isFinite(v) ? v : Date.now(); };
  return { id: String(n.id || id()), title: String(n.title || "").slice(0, 160), text: String(n.text || ""), book: String(n.book || S.books[0]).slice(0, 40), color: RIB.some(function (r) { return r[0] === n.color; }) ? n.color : "red", pinned: !!n.pinned, created: num(n.created), edited: num(n.edited), binned: n.binned ? num(n.binned) : 0 };
}
function save() {
  if (DEMO) return true;
  try { localStorage.setItem(KEY, JSON.stringify(S)); return true; }
  catch (e) { toast("This browser is out of space. Save a backup, then empty the bin."); return false; }
}
function oldNotes() { // notes written in the first version of this app
  try {
    return (JSON.parse(localStorage.getItem("notesData")) || []).map(function (n) {
      var lines = String(n.text || "").split("\n"), t = +n.id || Date.now(), long = lines[0].length > 80;
      return make({ title: long ? "" : lines[0], text: long ? n.text : lines.slice(1).join("\n").trim(), color: { green: "green", blue: "blue", yellow: "yellow", orange: "orange" }[n.color] || "red", pinned: !!n.pinned, created: t, edited: t });
    });
  } catch (e) { return []; }
}
function firstNotes() {
  var h = 36e5, t = Date.now();
  return [
    make({ title: "How this khata works", text: "Everything saves by itself, on this device only.\n\n## Try these\n- [x] Open the khata\n- [ ] Click this page to write on it\n- [ ] Tick a box while reading\n- [ ] Change the ribbon colour on the left\n\nAdd #tags anywhere in a note and they appear on the red cover. Bangla works too: আজকের কথা লিখে রাখো।", pinned: true, edited: t }),
    make({ title: "Bazar list", text: "- [x] Rice, 5 kg\n- [x] Lentils\n- [ ] Eggs, one dozen\n- [ ] Green chillies\n- [ ] Tea\n\n#home", color: "green", created: t - 5 * h, edited: t - 5 * h }),
    make({ title: "Data structures, week 4", text: "## Binary search tree\n- Left child is smaller, right child is larger\n- Search takes about *log n* steps when the tree is balanced\n- A sorted input makes it a straight line\n\n> Ask: when is a hash table the better choice?\n\n#exam #algorithms", book: "Study", color: "blue", created: t - 27 * h, edited: t - 26 * h }),
    make({ title: "Questions for the client", text: "1. Who updates the products?\n2. Which payment methods first?\n3. Is there a logo file?\n\n#meeting", book: "Work", color: "yellow", created: t - 50 * h, edited: t - 49 * h })
  ];
}
function load() {
  var raw = null;
  if (!DEMO) try { raw = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (raw && Array.isArray(raw.notes)) {
    if (Array.isArray(raw.books) && raw.books.length) S.books = raw.books.map(String);
    S.notes = raw.notes.map(clean).filter(Boolean); S.sort = raw.sort || "edited";
    var month = Date.now() - 30 * 864e5; S.notes = S.notes.filter(function (n) { return !n.binned || n.binned > month; });
  } else { var old = DEMO ? [] : oldNotes(); S.notes = old.length ? old : firstNotes(); save(); }
}

/* ---------- text ---------- */
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
var TAG = /(^|\s)#([\p{L}\p{N}_][\p{L}\p{M}\p{N}_-]*)/gu;
function noCode(t) { return t.replace(/```[\s\S]*?(```|$)/g, " ").replace(/`[^`\n]*`/g, " "); }
function tagsOf(n) { var r = [], m; TAG.lastIndex = 0; var t = noCode(n.text); while ((m = TAG.exec(t))) { var k = m[2].toLowerCase(); if (r.indexOf(k) < 0) r.push(k); } return r; }
function inline(s) {
  var keep = [], hold = function (h) { keep.push(h); return "\u0001" + (keep.length - 1) + "\u0001"; };
  s = s.replace(/\u0001/g, "").replace(/`([^`]+)`/g, function (_, c) { return hold("<code>" + esc(c) + "</code>"); });
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+)\)/g, function (_, t, u) { return hold('<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(t) + "</a>"); });
  s = s.replace(/https?:\/\/[^\s<\u0001]+[^\s<\u0001.,;:!?)]/g, function (u) { return hold('<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(u) + "</a>"); });
  s = s.replace(TAG, function (_, a, t) { return a + hold('<span class="tag">#' + esc(t) + "</span>"); });
  s = esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*])\*([^*\s][^*]*?)\*/g, "$1<em>$2</em>").replace(/~~(.+?)~~/g, "<del>$1</del>");
  return s.replace(/\u0001(\d+)\u0001/g, function (_, i) { return keep[i]; });
}
function render(md) {
  var L = md.split("\n"), h = "", i = 0, m;
  while (i < L.length) {
    var l = L[i];
    if (/^```/.test(l)) { var c = []; i++; while (i < L.length && !/^```/.test(L[i])) c.push(L[i++]); i++; h += "<pre><code>" + esc(c.join("\n")) + "</code></pre>"; }
    else if (!l.trim()) i++;
    else if ((m = /^(#{1,3})\s+(.*)/.exec(l))) { h += "<h" + m[1].length + ">" + inline(m[2]) + "</h" + m[1].length + ">"; i++; }
    else if (/^(-{3,}|\*{3,})\s*$/.test(l)) { h += "<hr>"; i++; }
    else if (/^\s*[-*] \[[ xX]\]/.test(l)) { h += '<ul class="todo">'; while (i < L.length && (m = /^\s*[-*] \[([ xX])\] ?(.*)/.exec(L[i]))) { var d = m[1] !== " "; h += '<li><label><input type="checkbox" data-l="' + i + '"' + (d ? " checked" : "") + '><span' + (d ? ' class="done"' : "") + ">" + inline(m[2]) + "</span></label></li>"; i++; } h += "</ul>"; }
    else if (/^\s*[-*] /.test(l)) { h += "<ul>"; while (i < L.length && /^\s*[-*] /.test(L[i]) && !/^\s*[-*] \[[ xX]\]/.test(L[i])) h += "<li>" + inline(L[i++].replace(/^\s*[-*] /, "")) + "</li>"; h += "</ul>"; }
    else if ((m = /^\s*(\d+)[.)] /.exec(l))) { h += '<ol start="' + (+m[1]) + '">'; while (i < L.length && /^\s*\d+[.)] /.test(L[i])) h += "<li>" + inline(L[i++].replace(/^\s*\d+[.)] /, "")) + "</li>"; h += "</ol>"; }
    else if (/^> ?/.test(l)) { var q = []; while (i < L.length && /^> ?/.test(L[i])) q.push(inline(L[i++].replace(/^> ?/, ""))); h += "<blockquote>" + q.join("<br>") + "</blockquote>"; }
    else { var p = [inline(L[i++])]; while (i < L.length && L[i].trim() && !/^(#{1,3}\s|```|> ?|\s*[-*] |\s*\d+[.)] |-{3,}\s*$)/.test(L[i])) p.push(inline(L[i++])); h += "<p>" + p.join("<br>") + "</p>"; }
  }
  return h || "<p>Nothing written yet.</p>";
}
function plain(t) { return t.replace(/^```.*$/gm, "").replace(/^\s*[-*] \[[xX]\] ?/gm, "✓ ").replace(/^\s*[-*] \[ \] ?/gm, "○ ").replace(/^(#{1,3}|>|\s*[-*])\s+/gm, "").replace(/\*\*|~~|`/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\s+/g, " ").trim(); }
function ago(t) {
  var d = new Date(t), n = new Date(), day = function (x) { return new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(); }, k = Math.round((day(n) - day(d)) / 864e5);
  if (k === 0) return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); if (k === 1) return "Yesterday";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: d.getFullYear() === n.getFullYear() ? undefined : "numeric" });
}
function hit(s) { s = String(s); if (!query) return esc(s); var i = s.toLowerCase().indexOf(query); return i < 0 ? esc(s) : esc(s.slice(0, i)) + "<mark>" + esc(s.slice(i, i + query.length)) + "</mark>" + hit(s.slice(i + query.length)); }
function color(n) { return (RIB.find(function (r) { return r[0] === n.color; }) || RIB[0])[2]; }

/* ---------- lists ---------- */
function inView(n) { return view.kind === "bin" ? !!n.binned : !n.binned && (view.kind === "all" || n.book === view.name); }
function shown() {
  return S.notes.filter(function (n) { return inView(n) && (!tag || tagsOf(n).indexOf(tag) >= 0) && (!query || (n.title + "\n" + n.text).toLowerCase().indexOf(query) >= 0); }).sort(function (a, b) {
    return (b.pinned - a.pinned) || (S.sort === "title" ? (a.title || a.text).localeCompare(b.title || b.text) : b[S.sort === "created" ? "created" : "edited"] - a[S.sort === "created" ? "created" : "edited"]);
  });
}
function drawCover() {
  var live = S.notes.filter(function (n) { return !n.binned; }), bin = S.notes.length - live.length;
  var row = function (k, name, label, c) { return '<button type="button" data-k="' + k + '" data-n="' + esc(name) + '" aria-current="' + (view.kind === k && (k !== "book" || view.name === name)) + '"><span>' + esc(label) + "</span><i>" + c + "</i></button>"; };
  $("#books").innerHTML = row("all", "", "All notes", live.length) + "<hr>" + S.books.map(function (b) { return row("book", b, b, live.filter(function (n) { return n.book === b; }).length); }).join("") + '<button type="button" data-k="add"><span>Add a notebook</span></button><hr>' + row("bin", "", "Bin", bin);
  var c = {}; live.forEach(function (n) { tagsOf(n).forEach(function (t) { c[t] = (c[t] || 0) + 1; }); });
  if (tag && !c[tag]) tag = "";
  var ks = Object.keys(c).sort(function (a, b) { return c[b] - c[a] || a.localeCompare(b); }).slice(0, 24);
  $(".tagbox").hidden = !ks.length;
  $("#tags").innerHTML = ks.map(function (t) { return '<button type="button" data-t="' + esc(t) + '" aria-pressed="' + (t === tag) + '">#' + esc(t) + "</button>"; }).join("");
  $("#mode").textContent = document.documentElement.dataset.mode === "dark" ? "Day page" : "Night page";
}
function drawList() {
  var l = shown();
  $("#where").textContent = (view.kind === "all" ? "All notes" : view.kind === "bin" ? "Bin" : view.name) + (tag ? " · #" + tag : "");
  $("#sort").value = S.sort;
  var head = view.kind === "bin" && l.length ? '<div class="empty" style="padding:4px 10px 14px">Notes here are deleted after 30 days.<br><button type="button" data-empty>Empty the bin</button></div>' : "";
  $("#items").innerHTML = head + l.map(function (n) {
    var p = plain(n.text), t = n.title || p.slice(0, 60) || "Untitled", b = n.title ? p : p.slice(60);
    if (query) { var i = b.toLowerCase().indexOf(query); if (i > 40) b = "…" + b.slice(i - 25); }
    var k = (n.text.match(/^\s*[-*] \[[ xX]\]/gm) || []), d = k.filter(function (x) { return /x/i.test(x); }).length;
    return '<button type="button" class="item" data-id="' + esc(n.id) + '" style="--rc:' + color(n) + '" aria-current="' + (cur && cur.id === n.id) + '"><b>' + hit(t) + "</b><p>" + hit(b.slice(0, 180)) + "</p><small><span>" + (n.pinned ? "Pinned · " : "") + ago(n.edited) + "</span>" + (k.length ? "<span>" + d + " of " + k.length + " done</span>" : "") + "</small></button>";
  }).join("") + (l.length ? "" : '<div class="empty">' + (query ? "No note has “" + esc(query) + "”." : view.kind === "bin" ? "The bin is empty." : "No notes here yet.") + (view.kind === "bin" ? "" : query || tag ? '<br><button type="button" data-clear>Clear search</button>' : '<br><button type="button" data-new>Write the first one</button>') + "</div>");
}
function draw() { drawCover(); drawList(); }

/* ---------- page ---------- */
function open(n, focus) {
  flush(); drop(n); cur = n; $("#page").classList.toggle("off", !n); document.body.classList.toggle("trash", !!(n && n.binned));
  if (!n) { draw(); return; }
  $("#title").value = n.title; $("#text").value = n.text; $("#title").readOnly = $("#text").readOnly = !!n.binned; $("#book").disabled = !!n.binned;
  var bs = S.books.indexOf(n.book) < 0 ? S.books.concat(n.book) : S.books;
  $("#book").innerHTML = bs.map(function (b) { return "<option" + (b === n.book ? " selected" : "") + ">" + esc(b) + "</option>"; }).join("");
  $("#ribbon").style.setProperty("--rc", color(n));
  $("#ribbon").innerHTML = RIB.map(function (r) { return '<button type="button" role="radio" aria-label="' + r[1] + '" aria-checked="' + (r[0] === n.color) + '" data-c="' + r[0] + '" style="--c:' + r[2] + '"></button>'; }).join("");
  $("#pin").setAttribute("aria-pressed", n.pinned); $("#mmenu [data-m=del]").textContent = n.binned ? "Put back" : "Move to bin";
  mode(!!n.binned || !focus && !!n.text.trim()); $("#saved").textContent = ""; stats(); draw(); $("#sheet").scrollTop = 0;
  if (focus) $("#title").focus();
}
function drop(next) { // a new note that was never written in is not worth keeping
  if (cur && cur !== next && !cur.binned && !cur.title.trim() && !cur.text.trim()) { S.notes = S.notes.filter(function (n) { return n !== cur; }); save(); }
}
function mode(r) {
  reading = r; $("#text").hidden = r; $("#read").hidden = !r; $("#view").textContent = r ? "Edit" : "Read"; $("#view").setAttribute("aria-pressed", r);
  $("#fmt").style.visibility = r ? "hidden" : ""; if (r && cur) $("#read").innerHTML = render(cur.text); else grow();
  $("#read").querySelectorAll("input").forEach(function (x) { x.disabled = !!(cur && cur.binned); });
}
function grow() { var t = $("#text"), s = $("#sheet"), y = s.scrollTop; t.style.height = "auto"; t.style.height = Math.ceil(t.scrollHeight / 32) * 32 + "px"; s.scrollTop = y; lines(); }
function lines() { var s = $("#sheet"); s.style.setProperty("--sh", "0px"); s.style.setProperty("--sh", s.scrollHeight + "px"); }
function stats() {
  if (!cur) return; var w = (cur.text.match(/[\p{L}\p{M}\p{N}'’-]+/gu) || []).length;
  $("#count").textContent = w + (w === 1 ? " word" : " words") + (w > 200 ? " · " + Math.round(w / 200) + " min read" : "");
  $("#when").textContent = (cur.binned ? "In the bin since " + ago(cur.binned) : "Edited " + ago(cur.edited));
}
function changed() {
  if (!cur || cur.binned) return; cur.title = $("#title").value; cur.text = $("#text").value; cur.edited = Date.now(); dirty = true; $("#saved").textContent = "Saving";
  stats(); clearTimeout(timer); timer = setTimeout(flush, 350);
}
function flush() { clearTimeout(timer); if (!dirty) return; dirty = false; $("#saved").textContent = save() ? (DEMO ? "Demo, not saved" : "Saved on this device") : "Not saved"; draw(); }
function add() { query = ""; $("#q").value = ""; tag = ""; if (view.kind === "bin") view = { kind: "all", name: "" }; var n = make({ book: view.kind === "book" ? view.name : S.books[0] }); S.notes.push(n); open(n, true); go("note"); nav(false); }
function go(v) { $("#app").dataset.view = v; if (v === "note" && innerWidth <= 760 && !(history.state && history.state.note)) history.pushState({ note: 1 }, ""); }
function closeNote() { if (history.state && history.state.note) history.back(); else leave(); }
function leave() { flush(); $("#app").dataset.view = "list"; if (innerWidth <= 760) { drop(null); cur = null; draw(); } }
function nav(o) { $("#app").classList.toggle("nav", o); $("#menu").setAttribute("aria-expanded", o); }
function bin(n) { var was = n.pinned; n.binned = Date.now(); n.pinned = false; save(); var nx = shown()[0] || null; if (innerWidth <= 760) { cur = n; closeNote(); } else open(nx); draw(); toast("Moved to the bin", function () { n.binned = 0; n.pinned = was; save(); if (innerWidth > 760) open(n); else draw(); }); }

/* ---------- small helpers ---------- */
var tt; function toast(m, undo) { var t = $("#toast"), b = t.lastElementChild; t.firstElementChild.textContent = m; b.hidden = !undo; b.onclick = function () { t.classList.remove("on"); undo(); }; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove("on"); }, undo ? 7000 : 3200); }
function ask(o) { // returns the typed text, true, or null
  return new Promise(function (ok) {
    var d = $("#dlg"); d.querySelector("h2").textContent = o.title; d.querySelector(".b").innerHTML = o.html || ""; d.querySelector(".d").innerHTML = (o.go ? '<button value="no" type="button" data-no>Cancel</button>' : "") + '<button class="go" value="go">' + esc(o.go || "Close") + "</button>";
    var no = d.querySelector("[data-no]"); if (no) no.onclick = function () { d.close("no"); };
    d.returnValue = ""; d.onclose = function () { var i = d.querySelector("input"); ok(d.returnValue === "go" ? (i ? i.value.trim() : true) : null); }; d.showModal(); var i = d.querySelector("input"); if (i) i.select();
  });
}
function file(name, type, body) { var a = document.createElement("a"), u = URL.createObjectURL(new Blob([body], { type: type })); a.href = u; a.download = name; a.click(); setTimeout(function () { URL.revokeObjectURL(u); }, 2000); }
function put(a, b, s, e) { var t = $("#text"); t.focus(); t.setSelectionRange(a, b); if (!document.execCommand("insertText", false, s)) t.setRangeText(s, a, b, "end"); if (e) t.setSelectionRange(e[0], e[1]); changed(); grow(); }
function fmt(k) {
  var t = $("#text"), v = t.value, a = t.selectionStart, b = t.selectionEnd, s = v.slice(a, b);
  if (k === "b" || k === "i") { var w = k === "b" ? "**" : "*", x = s || (k === "b" ? "bold" : "italic"); return put(a, b, w + x + w, [a + w.length, a + w.length + x.length]); }
  if (k === "a") { var u = /^https?:/.test(s) ? s : "https://", n = /^https?:/.test(s) || !s ? "link" : s, st = a + n.length + 3; return put(a, b, "[" + n + "](" + u + ")", [st, st + u.length]); }
  var p = { h: "## ", ul: "- ", todo: "- [ ] ", q: "> " }[k], from = v.lastIndexOf("\n", a - 1) + 1, to = v.indexOf("\n", b); if (to < 0) to = v.length;
  var L = v.slice(from, to).split("\n"), on = L.every(function (l) { return l.indexOf(p) === 0 && (k !== "ul" || !/^- \[/.test(l)); });
  var r = L.map(function (l) { return on ? l.slice(p.length) : p + l.replace(/^(#{1,3} |> |- \[[ xX]\] |- )/, ""); }).join("\n"); put(from, to, r, [from + r.length, from + r.length]);
}
function merge(d) {
  if (!d || !Array.isArray(d.notes)) throw 0;
  var ns = d.notes.map(clean).filter(Boolean), added = 0, up = 0;
  (Array.isArray(d.books) ? d.books : []).concat(ns.map(function (n) { return n.book; })).forEach(function (b) { b = String(b).slice(0, 40); if (b && S.books.indexOf(b) < 0) S.books.push(b); });
  ns.forEach(function (n) { var o = S.notes.find(function (x) { return x.id === n.id; }); if (!o) { S.notes.push(n); added++; } else if (n.edited > o.edited) { Object.assign(o, n); up++; } });
  save(); open(cur && S.notes.indexOf(cur) >= 0 ? cur : null); toast(added || up ? added + " added, " + up + " updated" : "Everything in this backup is already here");
}

/* ---------- events ---------- */
["#new", "#new2", "#fab"].forEach(function (s) { $(s).onclick = add; });
$("#menu").onclick = function () { nav(true); }; $("#shade").onclick = function () { nav(false); }; $("#back").onclick = closeNote;
addEventListener("popstate", function () { if ($("#app").dataset.view === "note") leave(); });
$("#books").onclick = async function (e) {
  var b = e.target.closest("button"); if (!b) return;
  if (b.dataset.k === "add") { var n = await ask({ title: "Name the notebook", html: '<input aria-label="Notebook name" maxlength="40" required>', go: "Add" }); if (!n) return; if (S.books.indexOf(n) < 0) S.books.push(n); save(); view = { kind: "book", name: n }; }
  else view = { kind: b.dataset.k, name: b.dataset.n };
  tag = ""; nav(false); if (innerWidth > 760) open(shown()[0] || null); else draw();
};
$("#books").ondblclick = async function (e) {
  var b = e.target.closest("[data-k=book]"); if (!b) return; var o = b.dataset.n, n = await ask({ title: "Rename notebook", html: '<input aria-label="Notebook name" maxlength="40" required value="' + esc(o) + '">', go: "Rename" });
  if (!n || n === o) return; if (S.books.indexOf(n) >= 0) S.books.splice(S.books.indexOf(o), 1); else S.books[S.books.indexOf(o)] = n;
  S.notes.forEach(function (x) { if (x.book === o) x.book = n; }); view.name = n; save(); open(cur);
};
$("#tags").onclick = function (e) { var b = e.target.closest("button"); if (!b) return; tag = tag === b.dataset.t ? "" : b.dataset.t; if (view.kind === "bin") view = { kind: "all", name: "" }; nav(false); draw(); };
$("#items").onclick = async function (e) {
  var b = e.target.closest("button"); if (!b) return;
  if (b.dataset.id) { var n = S.notes.find(function (x) { return x.id === b.dataset.id; }); open(n); go("note"); }
  else if ("new" in b.dataset) add();
  else if ("clear" in b.dataset) { query = tag = ""; $("#q").value = ""; draw(); }
  else if ("empty" in b.dataset) { var c = S.notes.filter(function (x) { return x.binned; }).length; if (await ask({ title: "Empty the bin?", html: c + (c === 1 ? " note" : " notes") + " will be deleted for good.", go: "Delete" })) { S.notes = S.notes.filter(function (x) { return !x.binned; }); save(); cur = null; open(null); } }
};
$("#q").oninput = function () { query = this.value.trim().toLowerCase(); drawList(); };
$("#sort").onchange = function () { S.sort = this.value; save(); drawList(); };
$("#title").oninput = changed; $("#text").oninput = function () { changed(); grow(); };
$("#title").onkeydown = function (e) { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); if (reading) mode(false); $("#text").focus(); } };
$("#text").onkeydown = function (e) {
  var t = this, a = t.selectionStart, m;
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing && a === t.selectionEnd) {
    var from = t.value.lastIndexOf("\n", a - 1) + 1, l = t.value.slice(from, a);
    if ((m = /^(\s*)(- \[[ xX]\] |- |> |(\d+)\. )(.*)$/.exec(l))) { e.preventDefault(); if (!m[4].trim()) put(from, a, ""); else put(a, a, "\n" + m[1] + (m[3] ? +m[3] + 1 + ". " : m[2].replace(/x/i, " "))); }
  }
};
$("#fmt").onmousedown = function (e) { e.preventDefault(); }; $("#fmt").onclick = function (e) { var b = e.target.closest("button"); if (b) fmt(b.dataset.f); };
$("#view").onclick = function () { flush(); mode(!reading); };
$("#read").onchange = function (e) { var i = e.target.dataset.l; if (i == null || !cur || cur.binned) return; var L = cur.text.split("\n"); L[i] = L[i].replace(/\[[ xX]\]/, e.target.checked ? "[x]" : "[ ]"); cur.text = L.join("\n"); $("#text").value = cur.text; cur.edited = Date.now(); e.target.nextElementSibling.classList.toggle("done", e.target.checked); dirty = true; flush(); stats(); };
$("#read").onclick = function (e) { if (!cur || cur.binned || e.target.closest("a,label") || String(getSelection())) return; mode(false); $("#text").focus({ preventScroll: true }); };
$("#pin").onclick = function () { if (!cur) return; cur.pinned = !cur.pinned; this.setAttribute("aria-pressed", cur.pinned); save(); draw(); };
$("#ribbon").onclick = function (e) { var b = e.target.closest("button"); if (!b || !cur) return; cur.color = b.dataset.c; $("#ribbon").style.setProperty("--rc", color(cur)); this.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-checked", x === b); }); save(); drawList(); };
$("#book").onchange = function () { if (cur) { cur.book = this.value; save(); if (view.kind === "book" && view.name !== cur.book) view.name = cur.book; draw(); } };
function menu(o) { $("#mmenu").hidden = !o; $("#more").setAttribute("aria-expanded", o); if (o) $("#mmenu button").focus(); }
$("#more").onclick = function (e) { e.stopPropagation(); menu($("#mmenu").hidden); }; document.addEventListener("click", function () { menu(false); });
$("#mmenu").onclick = function (e) {
  var k = e.target.dataset.m, n = cur; if (!k || !n) return; flush(); var all = (n.title ? "# " + n.title + "\n\n" : "") + n.text;
  if (k === "copy") navigator.clipboard.writeText(all).then(function () { toast("Copied"); }, function () { toast("The browser blocked copying"); });
  if (k === "md") file((n.title || "note").replace(/[\\/:*?"<>|\n]+/g, " ").trim().slice(0, 60) + ".md", "text/markdown", all);
  if (k === "print") { $("#read").innerHTML = render(n.text); print(); }
  if (k === "dup") { var c = make({ title: n.title ? n.title + " (copy)" : "", text: n.text, book: n.book, color: n.color }); S.notes.push(c); save(); open(c); }
  if (k === "del") { if (n.binned) { n.binned = 0; save(); view = { kind: "all", name: "" }; open(n); toast("Put back"); } else bin(n); }
};
$("#mode").onclick = function () { var d = document.documentElement, m = d.dataset.mode === "dark" ? "light" : "dark"; d.dataset.mode = m; if (!DEMO) try { localStorage.setItem("khata-mode", m); } catch (e) {} drawCover(); };
$("#backup").onclick = function () { flush(); file("khata-backup-" + new Date().toISOString().slice(0, 10) + ".json", "application/json", JSON.stringify(S, null, 1)); };
$("#restore").onclick = function () { $("#file").click(); };
$("#file").onchange = function () { var f = this.files[0]; this.value = ""; if (f) f.text().then(function (t) { merge(JSON.parse(t)); }).catch(function () { toast("That file is not a Khata backup"); }); };
var MOD = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl";
$("#keys").onclick = function () { nav(false); ask({ title: "Shortcuts", html: [["New note", "Alt N"], ["Search", MOD + " /"], ["Read or edit", MOD + " E"], ["Bold, italic, link", MOD + " B, I, K"], ["Rename a notebook", "Double click it"]].map(function (x) { return "<div><span>" + x[0] + "</span><kbd>" + x[1] + "</kbd></div>"; }).join("") }); };
addEventListener("keydown", function (e) {
  if ($("#dlg").open) return; var m = e.metaKey || e.ctrlKey, k = e.key.toLowerCase();
  if (e.key === "Escape") { menu(false); nav(false); }
  if (e.altKey && !m && e.code === "KeyN") { e.preventDefault(); add(); }
  if (m && k === "/") { e.preventDefault(); if (innerWidth <= 760 && cur) closeNote(); $("#q").focus(); }
  if (m && k === "e" && cur && !cur.binned) { e.preventDefault(); $("#view").click(); }
  if (m && !e.shiftKey && !reading && document.activeElement === $("#text") && { b: 1, i: 1, k: 1 }[k]) { e.preventDefault(); fmt(k === "k" ? "a" : k); }
});
addEventListener("pagehide", flush); document.addEventListener("visibilitychange", function () { if (document.hidden) flush(); });
addEventListener("resize", function () { if (cur) reading ? lines() : grow(); });
addEventListener("storage", function (e) { if (e.key !== KEY || dirty) return; var i = cur && cur.id; load(); cur = null; open(S.notes.find(function (n) { return n.id === i; }) || null); });

load(); if (innerWidth > 760) open(shown()[0] || null); else { $("#page").classList.add("off"); draw(); }
if (document.fonts) document.fonts.ready.then(function () { if (cur) document.querySelector("#text").hidden ? lines() : grow(); });
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js");
