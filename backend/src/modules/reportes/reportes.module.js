const reportesController = require('./controllers/reportes.controller');

module.exports = {
  controllers: [reportesController],
  routes: require('./reportes.routes'),
};
