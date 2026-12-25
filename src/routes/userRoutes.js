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
const ownerMiddleware = require("../middlewares/ownerMiddleware");

// Rotas públicas
router.post("/", createUser);
router.post("/login", loginUser);

// Precisa de token
router.get("/", authMiddleware, getUsers);

// Precisa de token e ser o dono da conta
router.get("/:id", authMiddleware, ownerMiddleware, getUserById);
router.put("/:id", authMiddleware, ownerMiddleware, updateUser);
router.delete("/:id", authMiddleware, ownerMiddleware, deleteUser);

module.exports = router;
