# 🚀 TaskFlow API - Backend REST com JWT

![status](https://img.shields.io/badge/status-online-brightgreen)
![node](https://img.shields.io/badge/Node.js-Backend-green)
![license](https://img.shields.io/badge/license-MIT-blue)

API REST completa com autenticação JWT desenvolvida com Node.js, Express, Prisma e PostgreSQL.

## 🌐 API em produção

🔗 https://api-gabriel-qda3.onrender.com

---

# 📚 Tecnologias utilizadas

- Node.js
- Express
- Prisma ORM
- PostgreSQL
- JWT Authentication
- Bcrypt
- Render

---

# 📁 Estrutura do projeto

```bash
src/
├── config/
├── controllers/
├── middlewares/
├── routes/
├── server.js
```

---

# 🔐 Funcionalidades

✅ Cadastro de usuários  
✅ Login com autenticação JWT  
✅ Rotas protegidas  
✅ Criptografia de senha  
✅ CRUD de usuários  
✅ Banco de dados PostgreSQL  

---

# ⚙️ Como rodar o projeto

## Clone o repositório

```bash
git clone https://github.com/GabrielSoft/taskflow-api
```

---

## Instale as dependências

```bash
npm install
```

---

## Configure o .env

```env
DATABASE_URL=sua_url
JWT_SECRET=seu_segredo
```

---

## Rode as migrations

```bash
npx prisma migrate dev
```

---

## Inicie o servidor

```bash
npm run dev
```

---

# 📌 Endpoints

## Criar usuário

POST `/users`

```json
{
  "name": "Gabriel",
  "email": "gabriel@email.com",
  "password": "123456"
}
```

---

## Login

POST `/users/login`

```json
{
  "email": "gabriel@email.com",
  "password": "123456"
}
```

---

## Listar usuários (rota protegida)

GET `/users`

Necessário token JWT no Header:

```bash
Authorization: Bearer seu_token
```

---

# 👨‍💻 Autor

Gabriel William

🔗 LinkedIn:
https://www.linkedin.com/in/gabriel-william7/

🔗 GitHub:
https://github.com/GabrielSoft

---

# 📷 Preview

![Preview](./preview.png)