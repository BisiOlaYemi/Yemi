const { streamGroq } = require('./groq');
const { profileAnswer } = require('./profile');

async function sendChat(messages, response, stream = streamGroq) {
  response.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  response.setHeader('Cache-Control', 'no-store, no-transform');
  response.setHeader('X-Accel-Buffering', 'no');
  const write = (event) => response.write('data: ' + JSON.stringify(event) + '\n\n');
  let started = false;
  try {
    await stream(messages, (token) => {
      started = true;
      write({ token });
    });
    if (!started) throw new Error('Empty response');
  } catch (error) {
    console.warn('Portfolio assistant unavailable:', error.message);
    if (started) {
      // Avoid mixing partial model output with a separate answer.
      write({ error: 'The reply was interrupted. Please try again.' });
      response.end();
      return;
    }
    write({ token: profileAnswer(messages.at(-1).content) });
  }
  write({ done: true });
  response.end();
}

module.exports = { sendChat };
