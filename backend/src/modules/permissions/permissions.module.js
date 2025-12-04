const permissionsController = require('./controllers/permissions.controller');

module.exports = {
  controllers: [permissionsController],
  routes: require('./permissions.routes'),
};
