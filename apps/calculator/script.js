"use strict";
var $ = function (s) { return document.querySelector(s); }, DEMO = /[?&]demo\b/.test(location.search);
var S = { tape: [], mem: 0, ans: 0, deg: true, south: true, sound: false, ex: "" }, fresh = false, inv = false;
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
function save() { if (!DEMO) try { localStorage.setItem("hishab-v1", JSON.stringify(S)); } catch (e) {} }
(function () {
  if (DEMO) { S.tape = [["1,250 × 12", 15000], ["15,000 + 7.5%", 16125], ["48,500 ÷ 4", 12125], ["√(3^2 + 4^2)", 5]]; S.ans = 5; S.ex = "12,35,500 + 15%"; return; }
  try { var o = JSON.parse(localStorage.getItem("hishab-v1")); if (o) { ["deg", "south", "sound"].forEach(function (k) { if (typeof o[k] === "boolean") S[k] = o[k]; }); ["mem", "ans"].forEach(function (k) { if (isFinite(o[k]) && o[k] !== null) S[k] = +o[k]; }); S.ex = String(o.ex || "").slice(0, 300); if (Array.isArray(o.tape)) S.tape = o.tape.filter(function (r) { return Array.isArray(r) && isFinite(r[1]) && r[1] !== null; }).slice(-200); } } catch (e) {}
})();
var show = function (n) { return Calc.show(n, S.south); };

/* ---------- keys ---------- */
var K = [["AC", "ac", "fn"], ["⌫", "del", "fn", "Delete"], ["%", "%", "fn", "Percent"], ["÷", "÷", "op", "Divide"], ["7"], ["8"], ["9"], ["×", "×", "op", "Multiply"], ["4"], ["5"], ["6"], ["−", "−", "op", "Minus"], ["1"], ["2"], ["3"], ["+", "+", "op", "Plus"], ["0"], ["00"], ["."], ["=", "=", "eq", "Equals"]];
$("#keys").innerHTML = K.map(function (k) { return '<button type="button" class="' + (k[2] || "num") + '" data-k="' + (k[1] || k[0]) + '"' + (k[3] ? ' aria-label="' + k[3] + '"' : "") + ">" + k[0] + "</button>"; }).join("");
function sci() {
  var a = [["2nd", "inv"], [S.deg ? "Deg" : "Rad", "deg"], ["(", "("], [")", ")"], ["MC", "mc"], ["MR", "mr"], ["M+", "m+"], ["M−", "m-"], inv ? ["sin⁻¹", "asin("] : ["sin", "sin("], inv ? ["cos⁻¹", "acos("] : ["cos", "cos("], inv ? ["tan⁻¹", "atan("] : ["tan", "tan("], ["π", "π"], inv ? ["∛", "cbrt("] : ["√", "√("], inv ? ["eˣ", "e^("] : ["ln", "ln("], inv ? ["10ˣ", "10^("] : ["log", "log("], ["Ans", "Ans"], ["x²", "^2"], ["xʸ", "^"], ["1/x", "^−1"], ["n!", "!"], ["mod", " mod "]];
  $("#sci").innerHTML = a.map(function (k) { return '<button type="button" data-k="' + k[1] + '"' + (k[1] === "inv" ? ' aria-pressed="' + inv + '"' : "") + (/^m[cr+-]$/.test(k[1]) ? ' class="mem"' : "") + ">" + k[0] + "</button>"; }).join("");
}
var ac; function click() { if (!S.sound) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = "square"; o.frequency.setValueAtTime(1900, t); o.frequency.exponentialRampToValueAtTime(700, t + .02); g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.0001, t + .035); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .04); } catch (e) {} }

/* ---------- display ---------- */
var ex = $("#ex");
function pretty(s) { return s.replace(/(^|[^\d.,\w])(\d[\d,]*)(?=(\.\d*)?(?![\d,]))/g, function (_, a, d) { d = d.replace(/,/g, ""); return a + (d.length > 15 ? d : /^0\d/.test(d) ? d : Number(d).toLocaleString(S.south ? "en-IN" : "en-US")); }); }
function setEx(v, pos) { // keeps the cursor beside the same character when commas move
  pos = pos == null ? v.length : pos; var n = v.slice(0, pos).replace(/,/g, "").length, p = pretty(v), i = 0; while (n && i < p.length) { if (p[i] !== ",") n--; i++; }
  ex.value = p; ex.setSelectionRange(i, i); if (i === p.length) ex.scrollLeft = 1e6;
}
function live() {
  var o = $("#out"), v = ex.value.trim(), n = null, msg = ""; S.ex = ex.value;
  if (v) try { n = Calc.run(v, { ans: S.ans, deg: S.deg }); } catch (e) { msg = e.message; }
  o.className = ""; o.textContent = !v ? "0" : n === null ? (msg === "Unfinished" ? "…" : msg) : show(n); if (n === null && v) o.className = "msg";
  o.style.fontSize = o.className ? "" : Math.min(1, 13 / o.textContent.length) * 100 + "%";
  $("#words").textContent = n !== null && Math.abs(n) >= 1000 ? Calc.words(n, S.south) + point(n) : "";
  $("#f-m").className = S.mem ? "" : "off"; $("#f-m").title = S.mem ? "Memory: " + show(S.mem) : ""; $("#f-a").textContent = S.deg ? "DEG" : "RAD"; $("#f-g").textContent = S.south ? "LAKH" : "MILLION"; save(); return n;
}
function point(n) { var d = /\.(\d+)$/.exec(show(n)); return d ? " point " + d[1].slice(0, 6).replace(/\d/g, function (x) { return ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"][x] + " "; }).trim() : ""; }
function type(s) {
  var a = ex.selectionStart, b = ex.selectionEnd, v = ex.value;
  if (fresh) { if (/^[\d.(√πa-zA-Z]/.test(s) && !/^e\^/.test(s) || /^(e\^|10\^)/.test(s)) { v = ""; a = b = 0; } else { v = "Ans"; a = b = 3; } fresh = false; }
  if (/^[+−×÷]$/.test(s) && a === b) { var pre = v.slice(0, a).replace(/\s+$/, ""), neg = s === "−"; if (!pre && !neg) { if (s === "+") return; pre = "Ans"; } if (/[+−×÷]$/.test(pre) && !(neg && /[×÷]$/.test(pre))) pre = pre.slice(0, -1).trimEnd(); if (/[×÷]$/.test(pre)) pre += " "; s = pre && !/[(×÷]\s?$/.test(pre) ? " " + s + " " : s; v = pre + v.slice(b); a = b = pre.length; }
  if (s === "." && /\d*\.\d*$/.test(v.slice(0, a).replace(/,/g, "").match(/[\d.]*$/)[0])) return;
  if (v.length > 300) return; setEx(v.slice(0, a) + s + v.slice(b), a + s.length); live();
}
function equals() {
  var v = ex.value.trim(); if (!v || fresh) return; var n;
  try { n = Calc.run(v, { ans: S.ans, deg: S.deg }); } catch (e) { $("#out").textContent = e.message === "Unfinished" ? "Finish the sum first" : e.message; $("#out").className = "msg"; $(".lcd").classList.remove("no"); void $(".lcd").offsetWidth; $(".lcd").classList.add("no"); return; }
  if (/^[\d.,\s]+$/.test(v)) return; var line = v.replace(/Ans/g, show(S.ans)); var open = (line.match(/\(/g) || []).length - (line.match(/\)/g) || []).length; while (open-- > 0) line += ")";
  S.tape.push([line, n]); if (S.tape.length > 200) S.tape.shift(); S.ans = n; tape(true); live(); fresh = true;
}
function press(k) {
  click(); if (k === "=") return equals();
  if (k === "ac") { fresh = false; ex.value = ""; return live(); }
  if (k === "del") { if (fresh) { fresh = false; } var a = ex.selectionStart, b = ex.selectionEnd, v = ex.value; if (a === b) { var m = /(\s[+−×÷]\s|a?(sin|cos|tan)\(|(ln|log|cbrt)\(|√\(|Ans| mod |,\d|.)$/.exec(v.slice(0, a)); if (!m) return; a -= m[0][0] === "," ? 1 : m[0].length; } setEx(v.slice(0, a) + v.slice(b), a); return live(); }
  if (k === "inv") { inv = !inv; return sci(); } if (k === "deg") { S.deg = !S.deg; sci(); return live(); }
  if (/^m[cr+-]$/.test(k)) { var n; if (k === "mc") S.mem = 0; else if (k === "mr") return type(show(S.mem).replace("−", "−")); else { n = live(); if (n === null) return; S.mem = Calc.run(S.mem + (k === "m+" ? "+" : "-") + "(" + n + ")"); toast("Memory is " + show(S.mem)); fresh = true; } return live(); }
  type(k);
}
function tape(now) {
  $("#tape").innerHTML = '<li class="head">Hishab<br>' + new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) + "</li>" + S.tape.map(function (r, i) { return '<li' + (now && i === S.tape.length - 1 ? ' class="in"' : "") + '><button type="button" data-i="' + i + '" aria-label="Use ' + esc(show(+r[1])) + '"><span>' + esc(r[0]) + "</span><b>" + show(+r[1]) + "</b></button></li>"; }).join("");
  var t = $("#tape"); t.scrollTop = t.scrollHeight; ["#cp", "#pr", "#tear"].forEach(function (s) { $(s).disabled = !S.tape.length; });
}
function labels() { $("#mode").textContent = document.documentElement.dataset.mode === "dark" ? "Day" : "Night"; $("#grp").textContent = S.south ? "Lakh and crore" : "Million and billion"; $("#grp").setAttribute("aria-pressed", S.south); $("#snd").textContent = S.sound ? "Key sound on" : "Key sound off"; $("#snd").setAttribute("aria-pressed", S.sound); }
var tt; function toast(m, undo) { var t = $("#toast"), b = t.lastElementChild; t.firstElementChild.textContent = m; b.hidden = !undo; b.onclick = function () { t.className = ""; undo(); }; t.className = "on"; clearTimeout(tt); tt = setTimeout(function () { t.className = ""; }, undo ? 7000 : 2600); }

/* ---------- units ---------- */
var U = {
  Length: [["Metre", 1], ["Kilometre", 1e3], ["Centimetre", .01], ["Millimetre", .001], ["Foot", .3048], ["Inch", .0254], ["Yard", .9144], ["Mile", 1609.344], ["Haat (18 in)", .4572]],
  Weight: [["Kilogram", 1], ["Gram", .001], ["Tonne", 1e3], ["Pound", .45359237], ["Ounce", .028349523125], ["Bhori", .0116638038], ["Maund (40 seer)", 37.3242]],
  Land: [["Decimal (shotangsho)", 435.6], ["Katha", 720], ["Bigha", 14400], ["Acre", 43560], ["Square foot", 1], ["Square metre", 10.763910417], ["Hectare", 107639.10417]],
  Heat: [["Celsius", 0], ["Fahrenheit", 1], ["Kelvin", 2]],
  Volume: [["Litre", 1], ["Millilitre", .001], ["Cubic metre", 1e3], ["US gallon", 3.785411784], ["UK gallon", 4.54609], ["US cup", .2365882365], ["Cubic foot", 28.316846592]],
  Data: [["Megabyte", 1], ["Kilobyte", .001], ["Gigabyte", 1e3], ["Terabyte", 1e6], ["Megabit", .125], ["Mebibyte", 1.048576], ["Gibibyte", 1073.741824]],
  Time: [["Hour", 3600], ["Minute", 60], ["Second", 1], ["Day", 86400], ["Week", 604800], ["Year (365 days)", 31536000]]
}, NOTE = { Land: "Katha and bigha differ by district. These are the common Dhaka sizes: 720 and 14,400 square feet.", Weight: "One bhori is 11.664 g. One maund is 37.324 kg.", Data: "1 GB is 1,000 MB here. The binary sizes are listed as mebibyte and gibibyte." }, kind = "Length";
function conv(v, a, b) { if (kind !== "Heat") return v * U[kind][a][1] / U[kind][b][1]; var c = a === 0 ? v : a === 1 ? (v - 32) * 5 / 9 : v - 273.15; return b === 0 ? c : b === 1 ? c * 9 / 5 + 32 : c + 273.15; }
function num(el) { try { return el.value.trim() ? Calc.run(el.value, { ans: S.ans, deg: S.deg }) : null; } catch (e) { return null; } }
function rnd(n) { return Number(n.toPrecision(8)); }
function kinds() { $("#kinds").innerHTML = Object.keys(U).map(function (k) { return '<button type="button" role="radio" aria-checked="' + (k === kind) + '">' + k + "</button>"; }).join(""); var o = U[kind].map(function (u, i) { return '<option value="' + i + '">' + u[0] + "</option>"; }).join(""); $("#u1").innerHTML = $("#u2").innerHTML = o; $("#u1").value = 0; $("#u2").value = { Length: 4, Weight: 3, Land: 1, Heat: 1 }[kind] || 1; units(); }
function units() { var v = num($("#uv")), a = +$("#u1").value, b = +$("#u2").value; $("#uo").textContent = v === null ? "…" : show(rnd(conv(v, a, b))); $("#un").textContent = NOTE[kind] || ""; $("#ul").innerHTML = v === null ? "" : U[kind].map(function (u, i) { return i === a || i === b ? "" : "<li><span>" + u[0] + "</span><b>" + show(rnd(conv(v, a, i))) + "</b></li>"; }).join(""); }

/* ---------- money ---------- */
var CUR = { BDT: "Bangladeshi taka", USD: "US dollar", MYR: "Malaysian ringgit", EUR: "Euro", GBP: "British pound", INR: "Indian rupee", SAR: "Saudi riyal", AED: "UAE dirham", QAR: "Qatari riyal", KWD: "Kuwaiti dinar", OMR: "Omani rial", SGD: "Singapore dollar", AUD: "Australian dollar", CAD: "Canadian dollar", JPY: "Japanese yen", CNY: "Chinese yuan", KRW: "South Korean won", THB: "Thai baht", IDR: "Indonesian rupiah", PKR: "Pakistani rupee", NPR: "Nepalese rupee", LKR: "Sri Lankan rupee", TRY: "Turkish lira", CHF: "Swiss franc" }, R = null, asked = false, failed = false;
$("#c1").innerHTML = $("#c2").innerHTML = Object.keys(CUR).map(function (c) { return '<option value="' + c + '">' + c + " · " + CUR[c] + "</option>"; }).join(""); $("#c1").value = "MYR"; $("#c2").value = "BDT";
try { R = JSON.parse(localStorage.getItem("hishab-rates")); if (!R || !R.r || !(R.r.USD > 0)) R = null; } catch (e) { R = null; }
function rates() {
  if (asked || (R && Date.now() < R.next)) return; asked = true; failed = false; money();
  fetch("https://open.er-api.com/v6/latest/USD").then(function (x) { return x.json(); }).then(function (j) { if (j.result !== "success") throw 0; R = { r: {}, at: j.time_last_update_unix * 1e3, next: Math.max(j.time_next_update_unix * 1e3, Date.now() + 36e5) }; Object.keys(CUR).forEach(function (c) { R.r[c] = j.rates[c]; }); try { localStorage.setItem("hishab-rates", JSON.stringify(R)); } catch (e) {} }).catch(function () { failed = true; }).then(function () { asked = false; money(); });
}
function cash(n) { return Math.abs(n) >= 1 ? n.toLocaleString(S.south ? "en-IN" : "en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : show(Number(n.toPrecision(4))); }
function money() {
  var v = num($("#cv")), a = $("#c1").value, b = $("#c2").value, n = $("#cn"); if (!R) { $("#co").textContent = "…"; $("#cl").innerHTML = ""; n.innerHTML = failed ? 'The rates could not be loaded. <button type="button" id="again">Try again</button>' : "Loading rates"; if (failed) $("#again").onclick = rates; return; }
  var x = function (c) { return v / R.r[a] * R.r[c]; }; $("#co").textContent = v === null ? "…" : cash(x(b));
  n.textContent = "1 " + a + " is " + show(Number((R.r[b] / R.r[a]).toPrecision(5))) + " " + b + ". Rates from " + new Date(R.at).toLocaleDateString("en-GB", { day: "numeric", month: "long" }) + (failed ? ", the last ones saved" : "") + ". Banks and transfer shops add their own margin. "; n.insertAdjacentHTML("beforeend", '<a href="https://www.exchangerate-api.com" target="_blank" rel="noopener noreferrer">Rates By Exchange Rate API</a>');
  $("#cl").innerHTML = v === null ? "" : ["BDT", "USD", "MYR", "EUR", "GBP", "INR", "SAR", "AED"].filter(function (c) { return c !== a && c !== b; }).slice(0, 5).map(function (c) { return "<li><span>" + CUR[c] + "</span><b>" + cash(x(c)) + "</b></li>"; }).join("");
}

/* ---------- events ---------- */
function tab(k) { ["calc", "unit", "money"].forEach(function (x) { $("#p-" + x).hidden = x !== k; $("#t-" + x).setAttribute("aria-selected", x === k); $("#t-" + x).tabIndex = x === k ? 0 : -1; }); document.body.dataset.tab = k; if (k === "money") { money(); rates(); } if (k === "unit") units(); }
$("nav").onclick = function (e) { var b = e.target.closest("button"); if (b) tab(b.id.slice(2)); };
$("nav").onkeydown = function (e) { var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; var k = ["calc", "unit", "money"], n = k[(k.indexOf(document.body.dataset.tab) + d + 3) % 3]; tab(n); $("#t-" + n).focus(); };
["#keys", "#sci"].forEach(function (s) { $(s).onmousedown = function (e) { e.preventDefault(); }; $(s).onclick = function (e) { var b = e.target.closest("button"); if (b) press(b.dataset.k); }; });
ex.oninput = function () { fresh = false; var v = ex.value.replace(/\*/g, "×").replace(/\//g, "÷").replace(/[-–]/g, "−"); setEx(v, ex.selectionStart); live(); };
ex.onpointerdown = function () { fresh = false; };
$("#tape").onclick = function (e) { var b = e.target.closest("button"); if (!b) return; var n = show(+S.tape[b.dataset.i][1]); if (document.body.dataset.tab !== "calc") { var f = document.body.dataset.tab === "unit" ? $("#uv") : $("#cv"); f.value = n; f.dispatchEvent(new Event("input")); return; } if (fresh || !/[+−×÷(^]\s*$/.test(ex.value)) { fresh = false; ex.value = ""; } setEx(ex.value + n); live(); };
$("#kinds").onclick = function (e) { var b = e.target.closest("button"); if (b) { kind = b.textContent; kinds(); } };
["#uv", "#u1", "#u2"].forEach(function (s) { $(s).oninput = units; }); ["#cv", "#c1", "#c2"].forEach(function (s) { $(s).oninput = money; });
$("#us").onclick = function () { var a = $("#u1").value; $("#u1").value = $("#u2").value; $("#u2").value = a; units(); }; $("#cs").onclick = function () { var a = $("#c1").value; $("#c1").value = $("#c2").value; $("#c2").value = a; money(); };
$("#mode").onclick = function () { var d = document.documentElement, m = d.dataset.mode === "dark" ? "light" : "dark"; d.dataset.mode = m; if (!DEMO) try { localStorage.setItem("hishab-mode", m); } catch (e) {} labels(); };
$("#grp").onclick = function () { S.south = !S.south; S.tape.forEach(function (r) { r[0] = pretty(r[0]); }); ex.value = pretty(ex.value); labels(); tape(); live(); units(); if (R) money(); };
$("#snd").onclick = function () { S.sound = !S.sound; labels(); click(); save(); };
$("#cp").onclick = function () { navigator.clipboard.writeText(S.tape.map(function (r) { return r[0] + " = " + show(+r[1]); }).join("\n")).then(function () { toast("Tape copied"); }, function () { toast("The browser blocked copying"); }); };
$("#pr").onclick = function () { print(); };
$("#tear").onclick = function () { var old = S.tape; S.tape = []; tape(); save(); toast("Tape torn off", function () { S.tape = old.concat(S.tape); tape(); save(); }); };
addEventListener("keydown", function (e) {
  if (document.body.dataset.tab !== "calc" || e.metaKey || e.ctrlKey || e.altKey) return; var on = document.activeElement, k = e.key;
  if (k === "Enter" && on.closest && on.closest("button") && on !== document.body && !on.closest("#keys,#sci")) return;
  var hitKey = k === "Enter" || k === "=" ? "=" : k === "Escape" ? "ac" : { "*": "×", x: "×", "/": "÷", "-": "−", "+": "+" }[k];
  if (hitKey) { e.preventDefault(); flash(hitKey); return press(hitKey); }
  if (on === ex && fresh && k.length === 1) { e.preventDefault(); return press(k); } if (on === ex) return;
  if (k === "Backspace") { e.preventDefault(); flash("del"); return press("del"); } if (/^[\d.()%!^]$/.test(k)) { e.preventDefault(); flash(k); press(k); }
});
function flash(k) { var b = [].find.call(document.querySelectorAll("#keys button,#sci button"), function (x) { return x.dataset.k === k; }); if (b) { b.classList.add("dn"); setTimeout(function () { b.classList.remove("dn"); }, 110); } }

sci(); labels(); tape(); kinds(); ex.value = pretty(S.ex); live(); tab("calc");
if (matchMedia("(hover:hover)").matches) { ex.focus(); ex.setSelectionRange(1e4, 1e4); }
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js");
