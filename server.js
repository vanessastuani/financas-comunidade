const express = require("express");
const path = require("node:path");
const fs = require("node:fs");
const { createDB, service } = require("./db");
const dir = path.join(__dirname, "data");
fs.mkdirSync(dir, { recursive: true });
const demo = process.argv.includes("--demo");
const db = createDB(demo ? ":memory:" : path.join(dir, "financas.sqlite"));
const api = service(db);
if (demo) {
  const day = new Date().toISOString().slice(0, 10);
  api.partner({ name: "Parceiro Exemplo" });
  api.topup({ partner: 1, amount: 300, day });
  api.sale({
    description: "Venda demonstrativa",
    amount: 150,
    day,
    mode: "cash",
  });
  api.sale({
    description: "Pedido parcelado",
    amount: 240,
    day,
    due: day,
    mode: "installments",
    installments: 3,
  });
  api.expense({ description: "Materiais", amount: 80, due: day, paid: day });
}
const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "32kb" }));
app.use(express.static(path.join(__dirname, "public")));
app.get("/api/state", (_req, res) => res.json({ ...api.state(), demo }));
for (const method of [
  "partner",
  "topup",
  "sale",
  "expense",
  "settle",
  "cancel",
])
  app.post("/api/" + method, (req, res) => {
    try {
      api[method](req.body || {});
      res.json({ ok: true });
    } catch (e) {
      res
        .status(400)
        .json({
          error: e.message.includes("UNIQUE constraint")
            ? "Nome já cadastrado"
            : e.message,
        });
    }
  });
app.use((err, req, res, next) =>
  res.status(400).json({ error: "Requisição inválida" }),
);
const port = Number(process.env.PORT || 3000);
app.listen(port, "127.0.0.1", () =>
  console.log(
    `Finanças Comunidade: http://localhost:${port} ${demo ? "(DEMONSTRAÇÃO)" : ""}`,
  ),
);
