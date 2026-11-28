const { DatabaseSync } = require("node:sqlite");
function createDB(path) {
  const db = new DatabaseSync(path);
  db.exec(
    `PRAGMA foreign_keys=ON; CREATE TABLE IF NOT EXISTS partners(id INTEGER PRIMARY KEY,name TEXT NOT NULL UNIQUE); CREATE TABLE IF NOT EXISTS sales(id INTEGER PRIMARY KEY,description TEXT NOT NULL,amount INTEGER NOT NULL,day TEXT NOT NULL,partner_id INTEGER REFERENCES partners(id),credit INTEGER NOT NULL DEFAULT 0,cancelled INTEGER NOT NULL DEFAULT 0); CREATE TABLE IF NOT EXISTS entries(id INTEGER PRIMARY KEY,kind TEXT NOT NULL,description TEXT NOT NULL,amount INTEGER NOT NULL,due TEXT NOT NULL,paid TEXT,sale_id INTEGER REFERENCES sales(id)); CREATE TABLE IF NOT EXISTS credits(id INTEGER PRIMARY KEY,partner_id INTEGER NOT NULL REFERENCES partners(id),amount INTEGER NOT NULL,day TEXT NOT NULL,description TEXT NOT NULL,sale_id INTEGER REFERENCES sales(id));`,
  );
  return db;
}
const check = (v, m) => {
  if (!v) throw Error(m);
};
const desc = (v) => {
  check(
    typeof v === "string" && v.trim().length > 0 && v.length <= 200,
    "Informe uma descrição válida",
  );
  return v.trim();
};
const money = (v) => {
  const n = Number(v);
  check(Number.isFinite(n) && n > 0 && n <= 10000000, "Valor inválido");
  const c = Math.round(n * 100);
  check(c > 0, "Valor mínimo: R$ 0,01");
  return c;
};
const date = (v) => {
  check(
    typeof v === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(v) &&
      !isNaN(Date.parse(v)) &&
      new Date(v).toISOString().slice(0, 10) === v,
    "Data inválida",
  );
  return v;
};
function monthAdd(d, i) {
  const [y, m, day] = d.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1 + i, 1));
  const last = new Date(
    Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0),
  ).getUTCDate();
  t.setUTCDate(Math.min(day, last));
  return t.toISOString().slice(0, 10);
}
function service(db) {
  const all = (sql, ...a) => db.prepare(sql).all(...a);
  const get = (sql, ...a) => db.prepare(sql).get(...a);
  const run = (sql, ...a) => db.prepare(sql).run(...a);
  const tx = (f) => {
    db.exec("BEGIN");
    try {
      const r = f();
      db.exec("COMMIT");
      return r;
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  };
  const balance = (id) =>
    get(
      "SELECT COALESCE(SUM(amount),0) AS n FROM credits WHERE partner_id=?",
      id,
    ).n;
  const partner = (id) => {
    check(
      get("SELECT id FROM partners WHERE id=?", id),
      "Parceiro inexistente",
    );
    return id;
  };
  return {
    partner(b) {
      run("INSERT INTO partners(name) VALUES(?)", desc(b.name));
    },
    topup(b) {
      return tx(() => {
        const id = partner(Number(b.partner)),
          a = money(b.amount),
          d = date(b.day);
        run(
          "INSERT INTO credits(partner_id,amount,day,description) VALUES(?,?,?,?)",
          id,
          a,
          d,
          "Recarga",
        );
        run(
          "INSERT INTO entries(kind,description,amount,due,paid) VALUES(?,?,?,?,?)",
          "in",
          "Recarga de crédito",
          a,
          d,
          d,
        );
      });
    },
    sale(b) {
      return tx(() => {
        const a = money(b.amount),
          d = date(b.day),
          name = desc(b.description),
          mode = b.mode;
        check(
          ["cash", "later", "installments"].includes(mode),
          "Modalidade inválida",
        );
        const c = b.credit ? money(b.credit) : 0;
        check(c <= a, "Crédito superior à venda");
        const p = c ? partner(Number(b.partner)) : null;
        if (c) check(balance(p) >= c, "Saldo de crédito insuficiente");
        const id = Number(
          run(
            "INSERT INTO sales(description,amount,day,partner_id,credit) VALUES(?,?,?,?,?)",
            name,
            a,
            d,
            p,
            c,
          ).lastInsertRowid,
        );
        if (c)
          run(
            "INSERT INTO credits(partner_id,amount,day,description,sale_id) VALUES(?,?,?,?,?)",
            p,
            -c,
            d,
            "Uso de crédito",
            id,
          );
        const rem = a - c;
        if (!rem) return;
        const n = mode === "installments" ? Number(b.installments) : 1;
        check(
          Number.isInteger(n) && n >= 1 && n <= 36 && n <= rem,
          "Número de parcelas inválido",
        );
        const first = mode === "cash" ? d : date(b.due);
        check(first >= d, "Vencimento anterior à venda");
        for (let i = 0; i < n; i++) {
          const v = Math.floor(rem / n) + (i < rem % n ? 1 : 0);
          run(
            "INSERT INTO entries(kind,description,amount,due,paid,sale_id) VALUES(?,?,?,?,?,?)",
            "in",
            name + (n > 1 ? ` (${i + 1}/${n})` : ""),
            v,
            monthAdd(first, i),
            mode === "cash" ? d : null,
            id,
          );
        }
      });
    },
    expense(b) {
      const a = money(b.amount),
        d = date(b.due),
        p = b.paid ? date(b.paid) : null;
      run(
        "INSERT INTO entries(kind,description,amount,due,paid) VALUES(?,?,?,?,?)",
        "out",
        desc(b.description),
        a,
        d,
        p,
      );
    },
    settle(b) {
      const id = Number(b.id),
        d = date(b.day);
      check(
        run("UPDATE entries SET paid=? WHERE id=? AND paid IS NULL", d, id)
          .changes === 1,
        "Conta inexistente ou já baixada",
      );
    },
    cancel(b) {
      return tx(() => {
        const id = Number(b.id),
          d = date(b.day),
          s = get("SELECT * FROM sales WHERE id=? AND cancelled=0", id);
        check(s, "Venda inexistente ou cancelada");
        check(d >= s.day, "Data anterior à venda");
        const paid = all(
          "SELECT * FROM entries WHERE sale_id=? AND paid IS NOT NULL AND kind='in'",
          id,
        );
        check(
          paid.every((e) => e.paid <= d),
          "Data anterior ao recebimento",
        );
        for (const e of paid)
          run(
            "INSERT INTO entries(kind,description,amount,due,paid,sale_id) VALUES(?,?,?,?,?,?)",
            "out",
            "Estorno: " + s.description,
            e.amount,
            d,
            d,
            id,
          );
        run("DELETE FROM entries WHERE sale_id=? AND paid IS NULL", id);
        if (s.credit)
          run(
            "INSERT INTO credits(partner_id,amount,day,description,sale_id) VALUES(?,?,?,?,?)",
            s.partner_id,
            s.credit,
            d,
            "Estorno de crédito",
            id,
          );
        run("UPDATE sales SET cancelled=1 WHERE id=?", id);
      });
    },
    state() {
      return {
        partners: all(
          "SELECT p.*,COALESCE(SUM(c.amount),0) balance FROM partners p LEFT JOIN credits c ON c.partner_id=p.id GROUP BY p.id ORDER BY p.name",
        ),
        sales: all("SELECT * FROM sales ORDER BY id DESC"),
        entries: all("SELECT * FROM entries ORDER BY due,id"),
        credits: all(
          "SELECT c.*,p.name FROM credits c JOIN partners p ON p.id=c.partner_id ORDER BY c.id DESC",
        ),
      };
    },
  };
}
module.exports = { createDB, service };
