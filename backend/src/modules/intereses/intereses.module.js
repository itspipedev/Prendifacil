const interesesController = require('./controllers/interes.controller');

module.exports = {
  controllers: [interesesController],
  routes: require('./intereses.routes'),
};
