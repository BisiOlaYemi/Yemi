// CRA loads this middleware in Node. Ollama credentials stay on the server.
const localApi = require('../lib/localApi');

module.exports = function setupApi(app) {
  app.post('/api/chat', localApi);
  app.get('/api/health', localApi);
};
