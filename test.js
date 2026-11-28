const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createDB, service } = require("./db");
const d = "2026-11-27";
const setup = () => service(createDB(":memory:"));
test("recargas, uso parcial, complemento e estorno sem dupla contagem", () => {
  const s = setup();
  s.partner({ name: "A" });
  s.topup({ partner: 1, amount: 100, day: d });
  s.topup({ partner: 1, amount: 50, day: d });
  s.sale({
    description: "Venda",
    amount: 170,
    day: d,
    mode: "cash",
    partner: 1,
    credit: 150,
  });
  let x = s.state();
  assert.equal(x.partners[0].balance, 0);
  assert.equal(
    x.entries.reduce((a, e) => a + e.amount, 0),
    17000,
  );
  s.cancel({ id: 1, day: d });
  x = s.state();
  assert.equal(x.partners[0].balance, 15000);
  assert.equal(x.entries.filter((e) => e.kind === "out")[0].amount, 2000);
  assert.throws(() => s.cancel({ id: 1, day: d }));
});
test("parcelas preservam centavos, baixa única e cancelamento", () => {
  const s = setup();
  s.sale({
    description: "Pedido",
    amount: 100,
    day: d,
    due: "2026-12-31",
    mode: "installments",
    installments: 3,
  });
  let x = s.state();
  assert.deepEqual(
    x.entries.map((e) => e.amount),
    [3334, 3333, 3333],
  );
  assert.equal(x.entries[2].due, "2027-02-28");
  s.settle({ id: 1, day: "2026-12-31" });
  assert.throws(() => s.settle({ id: 1, day: d }));
  s.cancel({ id: 1, day: "2027-01-01" });
  assert.equal(s.state().entries.length, 2);
});
test("saldo insuficiente não grava venda e despesa pendente pode ser baixada", () => {
  const s = setup();
  s.partner({ name: "A" });
  assert.throws(() =>
    s.sale({
      description: "X",
      amount: 10,
      credit: 10,
      partner: 1,
      day: d,
      mode: "cash",
    }),
  );
  assert.equal(s.state().sales.length, 0);
  s.expense({ description: "Conta", amount: 20, due: d });
  s.settle({ id: 1, day: d });
  assert.equal(s.state().entries[0].paid, d);
});
