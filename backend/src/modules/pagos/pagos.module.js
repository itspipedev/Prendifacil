const pagosController = require('./controllers/pagos.controller');

module.exports = {
  controllers: [pagosController],
  routes: require('./pagos.routes'),
};
