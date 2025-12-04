const authController = require('./controllers/auth.controller');

module.exports = {
  controllers: [authController],
  routes: require('./routes/auth.routes'),
};
