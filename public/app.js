"use strict";
const $ = (id) => document.getElementById(id);
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const brl = (n) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
    n / 100,
  );
const fmt = (d) => (d ? d.split("-").reverse().join("/") : "—");
let state = { partners: [], sales: [], entries: [], credits: [] };
function el(tag, text, cls) {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (cls) e.className = cls;
  return e;
}
function table(id, heads, rows) {
  const target = $(id);
  target.replaceChildren();
  if (!rows.length) {
    target.append(el("p", "Nenhum registro encontrado.", "empty"));
    return;
  }
  const wrap = el("div", undefined, "tableWrap"),
    t = el("table"),
    thead = el("thead"),
    tr = el("tr");
  heads.forEach((h) => tr.append(el("th", h)));
  thead.append(tr);
  t.append(thead);
  const body = el("tbody");
  for (const row of rows) {
    const r = el("tr");
    for (const val of row) {
      const c = el("td");
      if (val instanceof Node) c.append(val);
      else c.textContent = val;
      r.append(c);
    }
    body.append(r);
  }
  t.append(body);
  wrap.append(t);
  target.append(wrap);
}
function msg(text, error = false) {
  $("message").textContent = text;
  $("message").className = error ? "error" : "";
}
async function api(action, body) {
  const res = await fetch("/api/" + action, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw Error(data.error || "Erro na operação");
  return data;
}
async function refresh() {
  const res = await fetch("/api/state");
  if (!res.ok) throw Error("Não foi possível carregar os dados");
  state = await res.json();
  render();
}
function button(text, fn, cls = "secondary") {
  const b = el("button", text, cls);
  b.type = "button";
  b.onclick = async () => {
    b.disabled = true;
    try {
      await fn();
    } catch (e) {
      msg(e.message, true);
    } finally {
      b.disabled = false;
    }
  };
  return b;
}
function action(name, id, label) {
  return button(
    label,
    async () => {
      const day = prompt("Informe a data (AAAA-MM-DD):", today());
      if (!day) return;
      if (
        name === "cancel" &&
        !confirm(
          "Cancelar venda, devolver créditos e registrar estorno de valores recebidos?",
        )
      )
        return;
      await api(name, { id, day });
      await refresh();
      msg("Operação registrada com sucesso.");
    },
    name === "cancel" ? "danger" : "secondary",
  );
}
const match = (s, q) =>
  s.toLocaleLowerCase("pt-BR").includes(q.toLocaleLowerCase("pt-BR"));
const status = (e) =>
  e.paid ? "Liquidada" : e.due < today() ? "Vencida" : "Pendente";
function entryRow(e) {
  return [
    e.kind === "in" ? "Entrada" : "Saída",
    e.description,
    brl(e.amount),
    fmt(e.due),
    fmt(e.paid),
    status(e),
    e.paid ? "—" : action("settle", e.id, "Dar baixa"),
  ];
}
function render() {
  $("mode").textContent = state.demo
    ? "DEMONSTRAÇÃO • dados fictícios"
    : "Ambiente local";
  document.querySelectorAll(".partnerSelect").forEach((s) => {
    const old = s.value;
    s.replaceChildren(new Option("Selecione um parceiro", ""));
    for (const p of state.partners)
      s.append(new Option(p.name + " — " + brl(p.balance), p.id));
    s.value = old;
  });
  const month = $("month").value;
  const inMonth = (d) => !month || d.startsWith(month);
  const sum = (xs) => xs.reduce((a, e) => a + e.amount, 0);
  const paid = state.entries.filter((e) => e.paid && inMonth(e.paid));
  const incoming = sum(paid.filter((e) => e.kind === "in")),
    outgoing = sum(paid.filter((e) => e.kind === "out"));
  const pending = state.entries.filter((e) => !e.paid && inMonth(e.due));
  const sales = sum(state.sales.filter((s) => !s.cancelled && inMonth(s.day)));
  const cards = [
    ["Vendas registradas", sales],
    ["Entradas realizadas", incoming],
    ["Saídas realizadas", outgoing],
    ["Resultado de caixa", incoming - outgoing],
    ["A receber", sum(pending.filter((e) => e.kind === "in"))],
    ["A pagar", sum(pending.filter((e) => e.kind === "out"))],
    [
      "Créditos disponíveis (total)",
      state.partners.reduce((a, p) => a + p.balance, 0),
    ],
  ];
  $("cards").replaceChildren(
    ...cards.map(([label, n]) => {
      const d = el("div", undefined, "metric");
      d.append(
        el("small", label),
        el("strong", brl(n), n < 0 ? "negative" : ""),
      );
      return d;
    }),
  );
  $("chart").replaceChildren(
    ...[
      ["Entradas", incoming],
      ["Saídas", outgoing],
    ].map(([label, n], i) => {
      const row = el("div", undefined, "barrow"),
        track = el("div", undefined, "track"),
        bar = el("div", undefined, "bar" + (i ? " out" : ""));
      bar.style.width = (n / Math.max(incoming, outgoing, 1)) * 100 + "%";
      track.append(bar);
      row.append(el("span", label), track, el("strong", brl(n)));
      return row;
    }),
  );
  const heads = [
    "Tipo",
    "Descrição",
    "Valor",
    "Vencimento",
    "Baixa",
    "Situação",
    "Ação",
  ];
  table(
    "upcoming",
    heads,
    state.entries
      .filter((e) => !e.paid)
      .slice(0, 8)
      .map(entryRow),
  );
  table(
    "salesTable",
    ["Data", "Descrição", "Valor", "Crédito usado", "Situação", "Ação"],
    state.sales
      .filter((s) => match(s.description, $("salesFilter").value))
      .map((s) => [
        fmt(s.day),
        s.description,
        brl(s.amount),
        brl(s.credit),
        s.cancelled ? "Cancelada" : "Ativa",
        s.cancelled ? "—" : action("cancel", s.id, "Cancelar"),
      ]),
  );
  table(
    "expensesTable",
    heads,
    state.entries.filter((e) => e.kind === "out").map(entryRow),
  );
  table(
    "entriesTable",
    heads,
    state.entries
      .filter(
        (e) =>
          match(e.description, $("entryFilter").value) &&
          (!$("kindFilter").value || e.kind === $("kindFilter").value) &&
          (!$("statusFilter").value ||
            ($("statusFilter").value === "paid" ? e.paid : !e.paid)),
      )
      .map(entryRow),
  );
  table(
    "partnersTable",
    ["Parceiro", "Saldo de crédito"],
    state.partners.map((p) => [p.name, brl(p.balance)]),
  );
  table(
    "creditTable",
    ["Data", "Parceiro", "Movimentação", "Valor"],
    state.credits.map((c) => [
      fmt(c.day),
      c.name,
      c.description,
      brl(c.amount),
    ]),
  );
}
function defaults(f) {
  for (const input of f.querySelectorAll("input[type=date]:not([name=paid])"))
    if (!input.value) input.value = today();
}
document.querySelectorAll("form").forEach((f) => {
  defaults(f);
  f.onsubmit = async (e) => {
    e.preventDefault();
    const b = f.querySelector("button");
    b.disabled = true;
    try {
      await api(f.dataset.action, Object.fromEntries(new FormData(f)));
      f.reset();
      defaults(f);
      await refresh();
      msg("Registro salvo com sucesso.");
    } catch (e) {
      msg(e.message, true);
    } finally {
      b.disabled = false;
    }
  };
});
document.querySelectorAll("nav button").forEach(
  (b) =>
    (b.onclick = () => {
      document
        .querySelectorAll(".page")
        .forEach((p) => (p.hidden = p.id !== b.dataset.page));
      document
        .querySelectorAll("nav button")
        .forEach((n) => n.classList.toggle("active", n === b));
      $("heading").textContent = b.textContent;
      msg("");
    }),
);
document.querySelector("nav button").classList.add("active");
$("month").value = today().slice(0, 7);
$("allMonths").onclick = () => {
  $("month").value = "";
  render();
};
for (const id of [
  "month",
  "salesFilter",
  "entryFilter",
  "kindFilter",
  "statusFilter",
])
  $(id).addEventListener("input", render);
refresh().catch((e) => msg(e.message, true));
