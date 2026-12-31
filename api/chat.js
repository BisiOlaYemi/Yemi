const { validateMessages } = require('../lib/profile');
const { sendChat } = require('../lib/chat');

module.exports = async function chat(request, response) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    response.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const messages = validateMessages(request.body);
  if (!messages) {
    response.status(400).json({ error: 'Please send a valid message to the assistant.' });
    return;
  }

  await sendChat(messages, response);
};

module.exports.config = { maxDuration: 60 };
