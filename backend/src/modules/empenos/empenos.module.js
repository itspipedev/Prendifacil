const empenosController = require('./controllers/empeno.controller');

module.exports = {
  controllers: [empenosController],
  routes: require('./empenos.routes'),
};
