"use strict";
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const KEY = "todo.v2", COLORS = ["#ff7a59", "#5aa9ff", "#4fd1a1", "#c58bff", "#ffc24b", "#ff7fb0", "#54d3e6"];
const PRI = ["None", "Low", "Medium", "High"], REP = { "": "Never", day: "Every day", week: "Every week", month: "Every month" };
const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"], MON = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/* ---------- dates (always local, stored as YYYY-MM-DD) ---------- */
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const plus = (n, from) => { const d = from ? parse(from) : new Date(); d.setDate(d.getDate() + n); return iso(d); };
const today = () => iso(new Date());
const say = (s, o) => parse(s).toLocaleDateString("en-GB", o);
const nice = (s) => s === today() ? "Today" : s === plus(1) ? "Tomorrow" : s === plus(-1) ? "Yesterday" : say(s, { weekday: "short", day: "numeric", month: "short" });
const clock = (t) => { const [h, m] = t.split(":").map(Number); return `${h % 12 || 12}${m ? ":" + String(m).padStart(2, "0") : ""} ${h < 12 ? "am" : "pm"}`; };

/* ---------- state ---------- */
const task = (t, o = {}) => ({ id: uid(), t, done: false, doneOn: "", due: "", time: "", p: 0, list: "", notes: "", sub: [], rep: "", ...o });
function starter() {
  const lists = [["Work", 1], ["Home", 0], ["Study", 3]].map(([n, c]) => ({ id: n.toLowerCase(), n, c: COLORS[c] }));
  return { theme: "dark", lists, tasks: [
    task("Send the homepage design for review", { due: today(), time: "11:00", p: 3, list: "work", sub: [{ t: "Export screens", d: true }, { t: "Write short notes", d: true }, { t: "Send the link", d: false }] }),
    task("Read chapter 4 and make flash cards", { due: today(), time: "16:30", p: 2, list: "study" }),
    task("Call home", { due: today(), time: "20:00", list: "home", rep: "week" }),
    task("Plan the week", { due: today(), done: true, doneOn: today(), list: "work", rep: "" }),
    task("Water the plants", { due: today(), done: true, doneOn: today(), list: "home" }),
    task("Pay the electricity bill", { due: plus(1), p: 3, list: "home", rep: "month" }),
    task("Practice presentation", { due: plus(3), p: 1, list: "study" }),
    task("Pick a new book", {})] };
}
function clean(s) {
  if (!s || !Array.isArray(s.tasks)) return null;
  const day = (v) => (/^\d{4}-\d\d-\d\d$/.test(v) ? v : ""), str = (v) => (typeof v === "string" ? v : "");
  const lists = (Array.isArray(s.lists) ? s.lists : []).filter((l) => l && l.id && l.n).map((l, i) => ({ id: String(l.id), n: String(l.n), c: /^#[0-9a-f]{6}$/i.test(l.c) ? l.c : COLORS[i % 7] }));
  return { theme: s.theme === "light" ? "light" : "dark", lists, tasks: s.tasks.filter((t) => t && typeof t.t === "string").map((t) => task(t.t, {
    id: /^[\w-]+$/.test(t.id) ? t.id : uid(), done: !!t.done, doneOn: day(t.doneOn), due: day(t.due), time: /^\d\d:\d\d$/.test(t.time) ? t.time : "", p: [0, 1, 2, 3].includes(t.p) ? t.p : 0,
    list: lists.some((l) => l.id === t.list) ? t.list : "", notes: str(t.notes), rep: t.rep in REP ? t.rep : "", sub: (Array.isArray(t.sub) ? t.sub : []).filter((x) => x && typeof x.t === "string").map((x) => ({ t: x.t, d: !!x.d })) })) };
}
function load() {
  try { const s = clean(JSON.parse(localStorage.getItem(KEY))); if (s) return s; } catch {}
  const s = starter();
  try { // bring tasks over from the first version of this app
    const old = JSON.parse(localStorage.getItem("tasks"));
    if (Array.isArray(old) && old.length && old.every((x) => x && typeof x.text === "string")) s.tasks = old.map((x) => task(x.text, { done: !!x.done, doneOn: x.done ? today() : "", due: today() }));
  } catch {}
  return s;
}
let S = load(), view = "today", pick = "", open = null, undo = null, timer;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { toast("Storage is full, changes are not saved"); } };
const get = (id) => S.tasks.find((t) => t.id === id);
const listOf = (id) => S.lists.find((l) => l.id === id);
function change(fn, msg) { const before = JSON.stringify(S); fn(); save(); render(); if (msg) { undo = before; toast(msg, true); } }
function toast(msg, canUndo) { const t = $("toast"); t.firstElementChild.textContent = msg; t.lastElementChild.hidden = !canUndo; t.hidden = false; clearTimeout(timer); timer = setTimeout(() => (t.hidden = true), 5500); }
$("toast").lastElementChild.onclick = () => { if (undo) { S = JSON.parse(undo); undo = null; save(); theme(); render(); } $("toast").hidden = true; };

/* ---------- plain typing: "Pay rent tomorrow 6pm !high #home every month" ---------- */
function read(text) {
  let s = ` ${text} `; const o = {};
  const take = (re, fn) => { const m = s.match(re); if (m && fn(m) !== false) s = s.replace(m[0], " "); };
  take(/\s!(high|medium|med|low|[123])(?=\s)/i, (m) => { o.p = { high: 3, medium: 2, med: 2, low: 1 }[m[1].toLowerCase()] || +m[1]; });
  take(/\s#([\p{L}\p{M}\p{N}_-]+)(?=\s)/u, (m) => { o.tag = m[1]; });
  take(/\severy ?(day|week|month)(?=\s)/i, (m) => { o.rep = m[1].toLowerCase(); o.due = today(); });
  take(/\s(?:at )?(\d{1,2})(?::(\d\d))? ?(am|pm)(?=\s)/i, (m) => { let h = +m[1]; const n = +(m[2] || 0); if (h < 1 || h > 12 || n > 59) return false; h = (h % 12) + (/pm/i.test(m[3]) ? 12 : 0); o.time = `${String(h).padStart(2, "0")}:${String(n).padStart(2, "0")}`; });
  if (!o.time) take(/\s(?:at )?([01]?\d|2[0-3]):([0-5]\d)(?=\s)/, (m) => { o.time = `${m[1].padStart(2, "0")}:${m[2]}`; });
  let set = false; const due = (d) => { o.due = d; set = true; };
  take(/\s(today|tonight|tomorrow|tmr)(?=\s)/i, (m) => due(/^to(day|night)/i.test(m[1]) ? today() : plus(1)));
  if (!set) take(/\sin (\d{1,3}) (day|week)s?(?=\s)/i, (m) => due(plus(m[1] * (/week/i.test(m[2]) ? 7 : 1))));
  if (!set) take(new RegExp(`\\s(?:on |next )?(${DAYS.join("|")})(?=\\s)`, "i"), (m) => due(plus((DAYS.indexOf(m[1].toLowerCase()) - new Date().getDay() + 7) % 7 || 7)));
  if (!set) take(new RegExp(`\\s(?:on )?(\\d{1,2}) (${MON.join("|")})[a-z]*(?=\\s)`, "i"), (m) => { const n = new Date(), k = MON.indexOf(m[2].toLowerCase()); let d = new Date(n.getFullYear(), k, +m[1]); if (iso(d) < today()) d = new Date(n.getFullYear() + 1, k, +m[1]); if (d.getMonth() !== k) return false; due(iso(d)); });
  if (o.time && !o.due) o.due = today();
  o.t = s.replace(/\s+/g, " ").trim();
  return o;
}
const chip = (html, cls = "") => `<span class="chip ${cls}">${html}</span>`;
$("new").oninput = () => {
  const o = read($("new").value), c = [], l = o.tag && S.lists.find((x) => x.n.toLowerCase() === o.tag.toLowerCase());
  if (o.due) c.push(chip(nice(o.due))); if (o.time) c.push(chip(clock(o.time))); if (o.rep) c.push(chip(REP[o.rep])); if (o.p) c.push(chip(PRI[o.p], "P" + o.p));
  if (o.tag) c.push(chip(l ? `<i style="background:${l.c}"></i>${esc(l.n)}` : `New list: ${esc(o.tag)}`));
  $("hint").innerHTML = c.join("");
};
function addList(n) { const l = { id: uid(), n, c: COLORS[S.lists.length % COLORS.length] }; S.lists.push(l); return l; }
$("add").onsubmit = (e) => {
  e.preventDefault(); const o = read($("new").value); if (!o.t) return;
  change(() => {
    let list = view.startsWith("l:") ? view.slice(2) : "";
    if (o.tag) list = (S.lists.find((x) => x.n.toLowerCase() === o.tag.toLowerCase()) || addList(o.tag)).id;
    const due = o.due || (view === "today" ? today() : view === "upcoming" ? pick || plus(1) : "");
    S.tasks.unshift(task(o.t, { due, time: o.time || "", p: o.p || 0, rep: o.rep || "", list }));
    const shown = view === "all" || view === "l:" + list || (view === "today" && due && due <= today()) || (view === "upcoming" && due > today() && (!pick || pick === due));
    if (!shown) toast(due ? `Added for ${nice(due)}` : "Added to All tasks");
  });
  $("new").value = ""; $("hint").innerHTML = "";
};

/* ---------- actions ---------- */
function toggle(id) {
  const t = get(id), finishing = !t.done;
  change(() => {
    t.done = finishing; t.doneOn = finishing ? today() : "";
    if (finishing && t.rep) { // the next one is created, this one stays in Done
      const step = (d) => { if (t.rep !== "month") return plus(t.rep === "day" ? 1 : 7, d); const x = parse(d), k = x.getDate(), n = new Date(x.getFullYear(), x.getMonth() + 1, 1); n.setDate(Math.min(k, new Date(n.getFullYear(), n.getMonth() + 1, 0).getDate())); return iso(n); };
      let d = step(t.due || today()); while (d <= today()) d = step(d);
      S.tasks.push({ ...t, id: uid(), done: false, doneOn: "", due: d, sub: t.sub.map((x) => ({ ...x, d: false })) }); t.rep = "";
    }
  }, finishing ? "Done" : "Back on the list");
}
function remove(id) { if (open === id) open = null; change(() => { S.tasks = S.tasks.filter((t) => t.id !== id); }, "Task deleted"); }

/* ---------- drawing ---------- */
const ICON = { today: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3 7 7M17 17l1.7 1.7M18.7 5.3 17 7M7 17l-1.7 1.7"/>', upcoming: '<rect x="3.5" y="5" width="17" height="15.5" rx="3.5"/><path d="M3.5 10h17M8 2.8V6M16 2.8V6"/>', all: '<path d="M8.5 6H20M8.5 12H20M8.5 18H20M4 6h.01M4 12h.01M4 18h.01"/>', done: '<path d="m4.5 12.5 5 5 10-11"/>' };
const VIEWS = { today: "Today", upcoming: "Upcoming", all: "All tasks", done: "Done" };
const count = { today: () => S.tasks.filter((t) => !t.done && t.due && t.due <= today()).length, upcoming: () => S.tasks.filter((t) => !t.done && t.due > today()).length, all: () => S.tasks.filter((t) => !t.done).length, done: () => S.tasks.filter((t) => t.done).length };
function row(t, showDay) {
  const l = listOf(t.list), late = !t.done && t.due && t.due < today(), m = [];
  if (t.due && (showDay || late)) m.push(chip(nice(t.due), late ? "late" : "")); if (t.time) m.push(chip(clock(t.time))); if (t.p) m.push(chip(PRI[t.p], "P" + t.p));
  if (l) m.push(chip(`<i style="background:${l.c}"></i>${esc(l.n)}`)); if (t.sub.length) m.push(chip(`${t.sub.filter((x) => x.d).length} of ${t.sub.length}`)); if (t.rep) m.push(chip(REP[t.rep]));
  const col = t.p ? `style="--c:var(--p${t.p})"` : "";
  return `<li class="t ${t.done ? "done" : ""} ${open === t.id ? "sel" : ""}" data-id="${t.id}" tabindex="0"><button class="ck" ${col} role="checkbox" aria-checked="${t.done}" aria-label="${esc(t.t)}"><svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7"/></svg></button><div class="b"><strong>${esc(t.t)}</strong><div class="m">${m.join("")}</div></div>${t.done ? "" : '<span class="grip" title="Drag to reorder" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></svg></span>'}</li>`;
}
const group = (name, a, day, extra = "") => a.length ? `<h2 class="gh">${name} <span>${a.length}</span>${extra}</h2><ul>${a.map((t) => row(t, day)).join("")}</ul>` : "";
const empty = (a, b) => `<div class="empty"><b>${a}</b>${b}</div>`;
function render() {
  const T = S.tasks, now = today(), q = $("search").value.trim().toLowerCase();
  if (open && !get(open)) open = null;
  if (view.startsWith("l:") && !listOf(view.slice(2))) view = "today";
  $("views").innerHTML = Object.keys(VIEWS).map((v) => `<button class="nv" data-v="${v}" ${view === v && !q ? 'aria-current="page"' : ""}><svg viewBox="0 0 24 24">${ICON[v]}</svg><span>${VIEWS[v]}</span><b>${count[v]() || ""}</b></button>`).join("");
  $("lists").innerHTML = S.lists.map((l) => `<button class="nv" data-v="l:${esc(l.id)}" ${view === "l:" + l.id && !q ? 'aria-current="page"' : ""}><i style="background:${l.c}"></i><span>${esc(l.n)}</span><b>${T.filter((t) => !t.done && t.list === l.id).length || ""}</b></button>`).join("");
  const doneToday = T.filter((t) => t.done && t.doneOn === now), left = count.today(), pc = doneToday.length + left ? doneToday.length / (doneToday.length + left) : 0;
  $("day").textContent = new Date().getDate(); $("day").style.setProperty("--f", Math.round(pc * 100) + "%"); $("day").setAttribute("aria-label", `${Math.round(pc * 100)} percent of today is done`);
  let title = VIEWS[view], sub = "", h = "";
  $("week").hidden = view !== "upcoming" || !!q;
  if (q) {
    const a = T.filter((t) => [t.t, t.notes, ...t.sub.map((x) => x.t)].join(" ").toLowerCase().includes(q));
    title = "Search"; sub = `${a.length} ${a.length === 1 ? "task" : "tasks"} found`; h = group("Open", a.filter((t) => !t.done), true) + group("Done", a.filter((t) => t.done), true) || empty("Nothing matches", "Try a shorter word.");
  } else if (view === "today") {
    sub = say(now, { weekday: "long", day: "numeric", month: "long" }) + (left ? `. ${left} to go, ${doneToday.length} done.` : doneToday.length ? ". All done." : ".");
    h = group("Overdue", T.filter((t) => !t.done && t.due && t.due < now)) + group("To do", T.filter((t) => !t.done && t.due === now)); if (!h) h = empty(doneToday.length ? "That is the whole day" : "A clear day", doneToday.length ? "Everything is ticked off." : "Type above to add the first task.");
    h += group("Done today", doneToday);
  } else if (view === "upcoming") {
    if (pick && (pick <= now || pick > plus(7))) pick = "";
    $("week").innerHTML = Array.from({ length: 7 }, (_, i) => plus(i + 1)).map((d) => `<button data-d="${d}" aria-pressed="${pick === d}" aria-label="${say(d, { weekday: "long", day: "numeric", month: "long" })}">${say(d, { weekday: "short" })}<b>${parse(d).getDate()}</b><em>${"<u></u>".repeat(Math.min(3, T.filter((t) => !t.done && t.due === d).length))}</em></button>`).join("");
    const a = T.filter((t) => !t.done && t.due > now && (!pick || t.due === pick)); sub = pick ? say(pick, { weekday: "long", day: "numeric", month: "long" }) : "The next seven days, and after";
    h = [...new Set(a.map((t) => t.due))].sort().map((d) => group(nice(d), a.filter((t) => t.due === d))).join("") || empty("Nothing planned", "Add a task here, or type a day like friday.");
  } else if (view === "done") {
    const a = T.filter((t) => t.done).sort((x, y) => y.doneOn.localeCompare(x.doneOn)); sub = a.length ? `${a.length} finished` : "";
    h = group("Finished", a, true, '<button id="clear">Clear all</button>') || empty("Nothing here yet", "Finished tasks land here.");
  } else {
    const l = listOf(view.slice(2)), a = view === "all" ? T : T.filter((t) => t.list === l.id), o = a.filter((t) => !t.done); title = l ? l.n : title; sub = o.length ? `${o.length} open` : "Nothing open";
    h = group("Open", o, true, l ? '<button id="dropList">Delete list</button>' : "") || empty("Nothing open", "Type above to add a task.") + (l ? '<p style="text-align:center"><button id="dropList" class="del" style="margin:0">Delete list</button></p>' : ""); if (l) h += group("Done", a.filter((t) => t.done), true);
  }
  $("title").textContent = title; $("sub").textContent = sub; $("out").innerHTML = h; panel();
}
function go(v) { view = v; pick = ""; $("search").value = ""; open = null; render(); scrollTo(0, 0); }
$("views").onclick = $("lists").onclick = (e) => { const b = e.target.closest("[data-v]"); if (b) go(b.dataset.v); };
$("week").onclick = (e) => { const b = e.target.closest("[data-d]"); if (b) { pick = pick === b.dataset.d ? "" : b.dataset.d; render(); } };
$("search").oninput = render;
$("newList").onclick = () => { $("listForm").hidden = !$("listForm").hidden; if (!$("listForm").hidden) $("listName").focus(); };
$("listForm").onsubmit = (e) => { e.preventDefault(); const n = $("listName").value.trim(); if (!n) return; let l; change(() => { l = S.lists.find((x) => x.n.toLowerCase() === n.toLowerCase()) || addList(n); }); $("listName").value = ""; $("listForm").hidden = true; go("l:" + l.id); };
$("out").onclick = (e) => {
  if (e.target.id === "clear") return change(() => { S.tasks = S.tasks.filter((t) => !t.done); }, "Done tasks cleared");
  if (e.target.id === "dropList") { const id = view.slice(2); view = "all"; return change(() => { S.lists = S.lists.filter((l) => l.id !== id); S.tasks.forEach((t) => { if (t.list === id) t.list = ""; }); }, "List deleted, tasks kept"); }
  const li = e.target.closest(".t"); if (!li || e.target.closest(".grip")) return;
  if (e.target.closest(".ck")) return toggle(li.dataset.id);
  open = open === li.dataset.id ? null : li.dataset.id; render();
};

/* ---------- reorder: drag the grip, or Alt + arrow keys ---------- */
function reorder(ul) { const ids = [...ul.children].map((x) => x.dataset.id), slots = S.tasks.map((t, i) => (ids.includes(t.id) ? i : -1)).filter((i) => i >= 0), items = ids.map(get); slots.forEach((s, i) => { S.tasks[s] = items[i]; }); save(); }
$("out").addEventListener("pointerdown", (e) => {
  const g = e.target.closest(".grip"); if (!g) return; e.preventDefault();
  const li = g.closest("li"), ul = li.parentElement; li.classList.add("drag");
  // listen on the window: moving the row in the page drops pointer capture
  const move = (m) => {
    const o = [...ul.children].find((x) => { const r = x.getBoundingClientRect(); return x !== li && m.clientY > r.top && m.clientY < r.bottom; });
    if (!o) return; const r = o.getBoundingClientRect();
    ul.insertBefore(li, m.clientY > r.top + r.height / 2 ? o.nextSibling : o);
  };
  const end = () => { removeEventListener("pointermove", move); removeEventListener("pointerup", end); removeEventListener("pointercancel", end); li.classList.remove("drag"); reorder(ul); };
  addEventListener("pointermove", move); addEventListener("pointerup", end); addEventListener("pointercancel", end);
});
$("out").addEventListener("keydown", (e) => {
  const li = e.target.closest(".t"); if (!li || e.target !== li) return; const id = li.dataset.id;
  if (e.altKey && /Arrow(Up|Down)/.test(e.key)) { e.preventDefault(); const up = e.key === "ArrowUp", o = up ? li.previousElementSibling : li.nextElementSibling; if (o) { li.parentElement.insertBefore(li, up ? o : o.nextSibling); reorder(li.parentElement); li.focus(); } }
  else if (/^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); const a = [...document.querySelectorAll(".t")], n = a[a.indexOf(li) + (e.key === "ArrowUp" ? -1 : 1)]; if (n) n.focus(); }
  else if (e.key === "Enter") { e.preventDefault(); open = id; render(); $("dt").focus(); } else if (e.key === " ") { e.preventDefault(); toggle(id); } else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); remove(id); }
});

/* ---------- details ---------- */
let shown = null;
function panel() {
  const p = $("panel"), t = open && get(open); document.querySelector(".app").classList.toggle("open", !!t); p.hidden = !t; if (!t) { shown = null; return; }
  if (shown === t.id && p.contains(document.activeElement) && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && document.activeElement.type !== "checkbox") return; // never redraw under someone typing
  shown = t.id;
  p.innerHTML = `<div class="ph">Details<button class="ib" id="shut" aria-label="Close details"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
  <textarea id="dt" rows="2" aria-label="Task">${esc(t.t)}</textarea>
  <div class="two"><label class="f">Day<input type="date" id="dd" value="${t.due}"></label><label class="f">Time<input type="time" id="dh" value="${t.time}"></label></div>
  <div class="f">Priority<div class="seg" id="dp">${PRI.map((x, i) => `<button type="button" data-p="${i}" aria-pressed="${t.p === i}">${x === "Medium" ? "Mid" : x}</button>`).join("")}</div></div>
  <div class="two"><label class="f">List<select id="dl"><option value="">No list</option>${S.lists.map((l) => `<option value="${esc(l.id)}" ${l.id === t.list ? "selected" : ""}>${esc(l.n)}</option>`).join("")}</select></label><label class="f">Repeat<select id="dr">${Object.keys(REP).map((k) => `<option value="${k}" ${k === t.rep ? "selected" : ""}>${REP[k]}</option>`).join("")}</select></label></div>
  <div class="f">Steps<div id="ds">${t.sub.map((x, i) => `<div class="su" data-i="${i}"><input type="checkbox" ${x.d ? "checked" : ""} aria-label="${esc(x.t)}"><input value="${esc(x.t)}" aria-label="Step ${i + 1}"><button class="ib x" aria-label="Remove step"><svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7 7 17"/></svg></button></div>`).join("")}</div><form id="df"><input id="da" placeholder="Add a step" aria-label="Add a step"></form></div>
  <label class="f">Notes<textarea id="dn">${esc(t.notes)}</textarea></label><button class="del" id="dx">Delete task</button>`;
}
const edit = (fn) => { const t = get(open); if (t) change(() => fn(t)); };
const redraw = (fn) => { shown = null; if (document.activeElement) document.activeElement.blur(); edit(fn); };
$("panel").addEventListener("input", (e) => { const v = e.target.value; if (e.target.id === "dt" && v.trim()) edit((t) => { t.t = v.replace(/\n/g, " ").trim(); }); if (e.target.id === "dn") edit((t) => { t.notes = v; }); });
$("panel").addEventListener("change", (e) => {
  const v = e.target.value, k = { dd: "due", dh: "time", dl: "list", dr: "rep" }[e.target.id], s = e.target.closest(".su");
  if (k) edit((t) => { t[k] = v; if ((k === "time" || k === "rep") && v && !t.due) { t.due = today(); $("dd").value = t.due; } });
  if (s) { const i = +s.dataset.i; if (e.target.type === "checkbox") edit((t) => { t.sub[i].d = e.target.checked; }); else if (v.trim()) edit((t) => { t.sub[i].t = v.trim(); }); }
});
$("panel").addEventListener("submit", (e) => { e.preventDefault(); const v = $("da").value.trim(); if (v) { redraw((t) => t.sub.push({ t: v, d: false })); $("da").focus(); } });
$("panel").addEventListener("click", (e) => {
  if (e.target.closest("#shut")) { open = null; return render(); } if (e.target.id === "dx") return remove(open);
  const p = e.target.closest("[data-p]"), x = e.target.closest(".x"); if (p) redraw((t) => { t.p = +p.dataset.p; }); if (x) redraw((t) => t.sub.splice(+x.closest(".su").dataset.i, 1));
});

/* ---------- theme, backup, keys ---------- */
function theme() { document.documentElement.dataset.theme = S.theme; $("theme").textContent = S.theme === "dark" ? "Light mode" : "Dark mode"; document.querySelector("meta[name=theme-color]").content = S.theme === "dark" ? "#14161f" : "#eceef4"; }
$("theme").onclick = () => { S.theme = S.theme === "dark" ? "light" : "dark"; save(); theme(); };
$("export").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], { type: "application/json" })); a.download = `todo-backup-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
$("import").onclick = () => $("file").click();
$("file").onchange = async (e) => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; let s = null; try { s = clean(JSON.parse(await f.text())); } catch {} if (!s) return toast("That file is not a to-do backup"); change(() => { S = s; }, `Restored ${s.tasks.length} tasks`); theme(); };
document.querySelector(".brand").onclick = (e) => { e.preventDefault(); go("today"); };
$("more").onclick = () => { const on = document.querySelector(".side").classList.toggle("more"); $("more").setAttribute("aria-expanded", on); };
addEventListener("keydown", (e) => {
  if (e.key === "Escape") { if (document.activeElement !== document.body) document.activeElement.blur(); if (open) { open = null; render(); } else if ($("search").value) { $("search").value = ""; render(); } return; }
  if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  if (e.key === "/") { e.preventDefault(); $("search").focus(); } if (e.key === "n") { e.preventDefault(); $("new").focus(); } const v = Object.keys(VIEWS)[e.key - 1]; if (v) go(v);
});
let seen = today(); setInterval(() => { if (seen !== today()) { seen = today(); render(); } }, 30000);
addEventListener("storage", (e) => { if (e.key === KEY) { S = load(); theme(); render(); } });
theme(); render();
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js");
