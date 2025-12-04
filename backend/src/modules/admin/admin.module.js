const adminController = require('./controllers/admin.controller');

module.exports = {
  controllers: [adminController],
  routes: require('./admin.routes'),
};
