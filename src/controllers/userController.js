const prisma = require("../config/prisma");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const isText = (value) => typeof value === "string" && value.trim() !== "";

// CREATE USER
const createUser = async (req, res) => {
  const { name, email, password } = req.body ?? {};

  if (!isText(name) || !isText(email) || !isText(password)) {
    return res.status(400).json({
      message: "Todos os campos são obrigatórios",
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      message: "A senha precisa ter pelo menos 8 caracteres",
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
    // tratamento de email duplicado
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

// GET ALL (sem e-mail: a lista é visível para qualquer conta)
const getUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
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

// GET BY ID (só a própria conta, ver ownerMiddleware)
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

// UPDATE (só a própria conta)
const updateUser = async (req, res) => {
  const { id } = req.params;
  const { name, email } = req.body ?? {};

  if ((name !== undefined && !isText(name)) || (email !== undefined && !isText(email)) || (name === undefined && email === undefined)) {
    return res.status(400).json({
      message: "Envie um nome ou um e-mail válido",
    });
  }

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
    if (error.code === "P2002") {
      return res.status(400).json({
        message: "Email já cadastrado",
      });
    }

    return res.status(404).json({
      message: "Usuário não encontrado",
    });
  }
};

// DELETE (só a própria conta)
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

// LOGIN
const loginUser = async (req, res) => {
  const { email, password } = req.body ?? {};

  if (!isText(email) || !isText(password)) {
    return res.status(400).json({
      message: "Informe e-mail e senha",
    });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    const validPassword = user && (await bcrypt.compare(password, user.password));

    // Mesma resposta nos dois casos, para não revelar quais e-mails têm conta
    if (!validPassword) {
      return res.status(401).json({
        message: "E-mail ou senha inválidos",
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
