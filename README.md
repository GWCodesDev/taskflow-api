# TaskFlow API

API de contas de usuário: cadastro, login com JWT e rotas protegidas. É a base de login para um sistema de tarefas.

Feita com Node.js, Express, Prisma e PostgreSQL. No ar em [api-gabriel-qda3.onrender.com](https://api-gabriel-qda3.onrender.com). O servidor é gratuito e pode levar cerca de um minuto para acordar.

## Rotas

| Método | Rota | Acesso | O que faz |
| --- | --- | --- | --- |
| POST | `/users` | livre | Cria a conta |
| POST | `/users/login` | livre | Devolve o token, válido por 1 dia |
| GET | `/users` | com token | Lista as contas, sem e-mail |
| GET | `/users/:id` | dono da conta | Mostra os dados da conta |
| PUT | `/users/:id` | dono da conta | Altera nome ou e-mail |
| DELETE | `/users/:id` | dono da conta | Apaga a conta |

O token vai no cabeçalho `Authorization: Bearer <token>`.

```bash
curl -X POST http://localhost:3000/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ana@exemplo.com","password":"senha-de-teste"}'
```

## Segurança

- A senha é guardada com hash (bcrypt) e nunca aparece nas respostas.
- Cada pessoa só vê, altera e apaga a própria conta.
- O login errado dá a mesma resposta, exista ou não uma conta com aquele e-mail.

## Como rodar

Você precisa do Node.js 20 ou mais novo e de um banco PostgreSQL.

```bash
git clone https://github.com/GWCodesDev/taskflow-api.git
cd taskflow-api
npm install
```

Crie um arquivo `.env`:

```env
DATABASE_URL="postgresql://usuario:senha@localhost:5432/taskflow"
JWT_SECRET="um-texto-longo-e-aleatorio"
```

```bash
npx prisma migrate dev
npm run dev
```

Testes: `npm test`. Eles usam um banco em memória e não precisam do PostgreSQL.

## Estrutura

```
server.js            inicia o Express
src/routes           rotas de usuário
src/middlewares      confere o token e o dono da conta
src/controllers      regras de cadastro, login e edição
prisma               modelo do banco e migrations
test                 testes da API
```

## Autor

Gabriel William · [Portfólio](https://gwcodes.com.br) · [LinkedIn](https://www.linkedin.com/in/gabriel-william7/)
