// Usado depois do authMiddleware: libera a rota só para o dono da conta
const ownerMiddleware = (req, res, next) => {
  if (Number(req.params.id) !== req.userId) {
    return res.status(403).json({
      message: "Você só pode acessar a sua própria conta",
    });
  }

  next();
};

module.exports = ownerMiddleware;
