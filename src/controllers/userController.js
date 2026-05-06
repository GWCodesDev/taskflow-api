const prisma = require("../config/prisma");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// 🔥 CREATE USER
const createUser = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      message: "Todos os campos são obrigatórios",
    });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    return res.status(201).json({
      message: "Usuário criado com sucesso",
      user,
    });

  } catch (error) {
    // 🔥 tratamento de email duplicado
    if (error.code === "P2002") {
      return res.status(400).json({
        message: "Email já cadastrado",
      });
    }

    console.log(error);

    return res.status(500).json({
      message: "Erro ao criar usuário",
    });
  }
};

// 🔥 GET ALL
const getUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    return res.status(200).json(users);

  } catch (error) {
    return res.status(500).json({
      message: "Erro ao buscar usuários",
    });
  }
};

// 🔥 GET BY ID
const getUserById = async (req, res) => {
  const { id } = req.params;

  try {
    const user = await prisma.user.findUnique({
      where: { id: Number(id) },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        message: "Usuário não encontrado",
      });
    }

    return res.status(200).json(user);

  } catch (error) {
    return res.status(500).json({
      message: "Erro ao buscar usuário",
    });
  }
};

// 🔥 UPDATE
const updateUser = async (req, res) => {
  const { id } = req.params;
  const { name, email } = req.body;

  try {
    const user = await prisma.user.update({
      where: { id: Number(id) },
      data: { name, email },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    return res.status(200).json({
      message: "Usuário atualizado com sucesso",
      user,
    });

  } catch (error) {
    return res.status(404).json({
      message: "Usuário não encontrado",
    });
  }
};

// 🔥 DELETE
const deleteUser = async (req, res) => {
  const { id } = req.params;

  try {
    await prisma.user.delete({
      where: { id: Number(id) },
    });

    return res.status(200).json({
      message: "Usuário deletado com sucesso",
    });

  } catch (error) {
    return res.status(404).json({
      message: "Usuário não encontrado",
    });
  }
};

// 🔐 LOGIN
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(404).json({
        message: "Usuário não encontrado",
      });
    }

    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword) {
      return res.status(401).json({
        message: "Senha inválida",
      });
    }

    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      message: "Login realizado com sucesso",
      token,
    });

  } catch (error) {
    return res.status(500).json({
      message: "Erro no login",
    });
  }
};

module.exports = {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  loginUser,
};