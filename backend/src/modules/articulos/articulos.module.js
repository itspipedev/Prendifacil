const articulosController = require('./controllers/articulos.controller');

module.exports = {
  controllers: [articulosController],
  routes: require('./articulos.routes'),
};
