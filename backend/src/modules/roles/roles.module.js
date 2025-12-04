const rolesController = require('./controllers/roles.controller');

module.exports = {
  controllers: [rolesController],
  routes: require('./roles.routes'),
};
