import { batch, csv, states, types } from "./checker.mjs";
const $ = (id) => document.getElementById(id);
const icons = {
  book: "M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21",
  spark: "M10 4Q11 12 19 13Q11 14 10 22Q9 14 1 13Q9 12 10 4ZM19 2v6M16 5h6",
  lock: "M5 10H19V21H5ZM8 10V7a4 4 0 0 1 8 0V10M12 15V17",
  arrow: "M4 12H20M14 6L20 12L14 18",
  down: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
  building:
    "M3 21h18M5 21V3h10v18m0-12h5v12M8 7h.5m3 0h.5M8 11h.5m3 0h.5M8 15h.5m3 0h.5",
  people:
    "M2 21v-2a6 5 0 0 1 12 0v2M8 3a4 4 0 1 0 .01 0M16 4a4 4 0 0 1 0 8M17 15q5 1 5 6",
};
for (const el of document.querySelectorAll("i"))
  el.outerHTML =
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    icons[el.dataset.icon] +
    '"/></svg>';
for (const [key, data] of Object.entries({ types, states }))
  $(key).textContent = Object.entries(data)
    .sort()
    .map(([k, v]) => k + " · " + v)
    .join("\n");
const dialog = document.querySelector("dialog");
$("guide").onclick = () => dialog.showModal();
$("close").onclick = () => dialog.close();
function add(parent, tag, text = "", cls = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = cls;
  parent.append(node);
  return node;
}
const input = $("ids"),
  gutter = add($("numbers"), "div");
let lines = 1,
  rows = [],
  visible = [],
  page = 0,
  filter = 0;
const size = 25;
function numberLines() {
  const start = Math.floor(input.scrollTop / 29);
  gutter.style.top = 14 - (input.scrollTop % 29) + "px";
  gutter.textContent = Array.from(
    { length: Math.min(lines - start, Math.ceil(input.clientHeight / 29) + 1) },
    (_, i) => start + i + 1,
  ).join("\n");
}
input.onscroll = numberLines;
new ResizeObserver(numberLines).observe(input);
function edit() {
  const split = input.value.split("\n");
  lines = input.value ? split.length : 3;
  numberLines();
  const n = split.filter((s) => s.trim()).length;
  $("count").textContent = n + " " + (n === 1 ? "entry" : "entries");
  $("run").disabled = !n;
  $("clear").hidden = !input.value;
  $("results").hidden = true;
  $("examples").hidden = false;
  $("status").textContent = "";
  rows = visible = [];
  $("rows").replaceChildren();
}
input.oninput = edit;
input.onpaste = (event) => {
  const value = event.clipboardData?.getData("text/plain");
  if (!value || value.length < 5000) return;
  event.preventDefault();
  input.setRangeText(value, input.selectionStart, input.selectionEnd, "end");
  edit();
};
edit();
function setInput(s) {
  input.value = s;
  input.scrollTop = 0;
  edit();
  input.focus();
}
$("clear").onclick = () => setInput("");
$("example").onclick = () => {
  if (
    !input.value.trim() ||
    confirm("Replace your entries with sample identifiers?")
  )
    setInput(
      "L17110MH1973PLC019786\nAAA-1234\nU72900KA2015PTC082345\nU12345ZZ2020PTC123456\nABC-12X4",
    );
};
function row(r) {
  const div = add($("rows"), "div", "", "row"),
    top = add(div, "div", "", "top");
  add(top, "small", "Line " + r.line);
  add(top, "span", r.id.length > 100 ? r.id.slice(0, 97) + "…" : r.id, "id");
  add(
    top,
    "span",
    r.errors.length ? "Invalid" : "Valid",
    r.errors.length ? "badge bad" : "badge",
  );
  if (r.errors.length) {
    for (const e of r.errors) add(div, "p", e, "error");
    return;
  }
  const list = add(div, "dl");
  for (const [k, v] of Object.entries({
    Entity: r.entity,
    Listing: r.listing || "Not applicable",
    State: r.state || "Not encoded",
    Year: r.year || "Not encoded",
    Type: r.type,
  })) {
    const field = add(list, "div");
    add(field, "dt", k);
    add(field, "dd", v);
  }
}
function render() {
  $("rows").replaceChildren();
  visible.slice(page * size, (page + 1) * size).forEach(row);
  $("pages").hidden = visible.length <= size;
  $("prev").disabled = !page;
  $("next").disabled = (page + 1) * size >= visible.length;
  $("page").textContent =
    "Page " + (page + 1) + " of " + Math.ceil(visible.length / size);
  $("results").scrollIntoView({ block: "start" });
}
function select(index) {
  filter = index;
  page = 0;
  visible = filter
    ? rows.filter((r) => Boolean(r.errors.length) === (filter === 2))
    : rows;
  Array.from($("filters").children).forEach((el, i) =>
    el.setAttribute("aria-pressed", i === filter),
  );
  render();
}
$("run").onclick = () => {
  rows = batch(input.value);
  const invalid = rows.filter((r) => r.errors.length).length;
  $("status").textContent = rows.length + " checked, " + invalid + " invalid.";
  $("results").hidden = false;
  $("examples").hidden = true;
  $("filters").replaceChildren();
  ["All", "Valid", "Invalid"].forEach((label, i) => {
    const n = [rows.length, rows.length - invalid, invalid][i];
    const button = add($("filters"), "button", label + " " + n);
    button.disabled = !n;
    button.onclick = () => select(i);
  });
  select(0);
};
input.onkeydown = (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") $("run").click();
};
$("prev").onclick = () => {
  page--;
  render();
};
$("next").onclick = () => {
  page++;
  render();
};
$("download").onclick = () => {
  const url = URL.createObjectURL(
    new Blob(["\uFEFF", csv(visible)], { type: "text/csv;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "identifiers-" + ["all", "valid", "invalid"][filter] + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
};
