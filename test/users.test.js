const test = require("node:test");
const assert = require("node:assert/strict");

process.env.JWT_SECRET = "segredo-de-teste";

// Banco em memória no lugar do Prisma, para os testes rodarem sem PostgreSQL
const users = [];
const pick = (user, select) =>
  user && select ? Object.fromEntries(Object.keys(select).map((key) => [key, user[key]])) : user;
const find = (where) => users.find((user) => user.id === where.id || user.email === where.email);
const missing = () => Object.assign(new Error("não encontrado"), { code: "P2025" });

require.cache[require.resolve("../src/config/prisma")] = {
  exports: {
    user: {
      create: async ({ data, select }) => {
        if (find({ email: data.email })) throw Object.assign(new Error("duplicado"), { code: "P2002" });
        const user = { id: users.length + 1, createdAt: new Date(), ...data };
        users.push(user);
        return pick(user, select);
      },
      findMany: async ({ select }) => users.map((user) => pick(user, select)),
      findUnique: async ({ where, select }) => pick(find(where), select) ?? null,
      update: async ({ where, data, select }) => {
        const user = find(where);
        if (!user) throw missing();
        for (const [key, value] of Object.entries(data)) if (value !== undefined) user[key] = value;
        return pick(user, select);
      },
      delete: async ({ where }) => {
        const index = users.indexOf(find(where));
        if (index < 0) throw missing();
        return users.splice(index, 1)[0];
      },
    },
  },
};

const app = require("../server");
let server, base, ana, bia;

const call = async (method, path, { body, token } = {}) => {
  const res = await fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
};

test.before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}/users`;
  for (const name of ["ana", "bia"]) {
    await call("POST", "", { body: { name, email: `${name}@exemplo.com`, password: "senha-de-teste" } });
  }
  const login = (name) => call("POST", "/login", { body: { email: `${name}@exemplo.com`, password: "senha-de-teste" } });
  ana = (await login("ana")).data.token;
  bia = (await login("bia")).data.token;
});

test.after(() => server.close());

test("cadastro guarda a senha com hash e não a devolve", async () => {
  const res = await call("POST", "", { body: { name: "Caio", email: "caio@exemplo.com", password: "senha-de-teste" } });
  assert.equal(res.status, 201);
  assert.equal(res.data.user.password, undefined);
  assert.match(users.find((user) => user.name === "Caio").password, /^\$2/);
});

test("cadastro recusa e-mail repetido, senha curta e corpo vazio", async () => {
  assert.equal((await call("POST", "", { body: { name: "Ana", email: "ana@exemplo.com", password: "senha-de-teste" } })).status, 400);
  assert.equal((await call("POST", "", { body: { name: "Davi", email: "davi@exemplo.com", password: "123" } })).status, 400);
  assert.equal((await call("POST", "")).status, 400);
});

test("login errado responde igual com ou sem conta", async () => {
  const wrong = await call("POST", "/login", { body: { email: "ana@exemplo.com", password: "outra-senha" } });
  const unknown = await call("POST", "/login", { body: { email: "ninguem@exemplo.com", password: "outra-senha" } });
  assert.equal(wrong.status, 401);
  assert.deepEqual(wrong, unknown);
});

test("rotas protegidas exigem token válido", async () => {
  assert.equal((await call("GET", "")).status, 401);
  assert.equal((await call("GET", "", { token: "invalido" })).status, 401);
});

test("a lista não mostra e-mail", async () => {
  const res = await call("GET", "", { token: ana });
  assert.equal(res.status, 200);
  assert.ok(res.data.length >= 2);
  assert.ok(res.data.every((user) => user.email === undefined && user.password === undefined));
});

test("uma conta não vê, não altera e não apaga a outra", async () => {
  assert.equal((await call("GET", "/2", { token: ana })).status, 403);
  assert.equal((await call("PUT", "/2", { token: ana, body: { name: "x" } })).status, 403);
  assert.equal((await call("DELETE", "/2", { token: ana })).status, 403);
  assert.equal(users.find((user) => user.id === 2).name, "bia");
});

test("o dono altera e apaga a própria conta", async () => {
  const updated = await call("PUT", "/2", { token: bia, body: { name: "Beatriz" } });
  assert.equal(updated.status, 200);
  assert.equal(updated.data.user.name, "Beatriz");
  assert.equal((await call("PUT", "/2", { token: bia, body: {} })).status, 400);
  assert.equal((await call("DELETE", "/2", { token: bia })).status, 200);
  assert.equal(users.some((user) => user.id === 2), false);
});
