const usuariosController = require('./controllers/usuarios.controller');

module.exports = {
  controllers: [usuariosController],
  routes: require('./usuarios.routes'),
};
