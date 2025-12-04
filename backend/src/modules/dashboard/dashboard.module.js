const dashboardController = require('./controllers/dashboard.controller');

module.exports = {
  controllers: [dashboardController],
  routes: require('./dashboard.routes'),
};
