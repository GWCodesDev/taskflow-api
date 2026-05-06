const express = require("express");
const router = express.Router();

const {
  createUser,
  getUsers,
  getUserById,
  deleteUser,
  updateUser,
  loginUser,
} = require("../controllers/userController");

const authMiddleware = require("../middlewares/authMiddleware");

// 🔓 Rotas públicas
router.post("/", createUser);
router.post("/login", loginUser);

// 🔒 Rotas protegidas (precisa de token)
router.get("/", authMiddleware, getUsers);
router.get("/:id", authMiddleware, getUserById);
router.put("/:id", authMiddleware, updateUser);
router.delete("/:id", authMiddleware, deleteUser);

module.exports = router;