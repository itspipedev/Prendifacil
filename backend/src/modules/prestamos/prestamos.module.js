const prestamosController = require('./controllers/prestamo.controller');

module.exports = {
  controllers: [prestamosController],
  routes: require('./prestamos.routes'),
};
