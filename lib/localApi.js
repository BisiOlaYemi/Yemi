const { streamReply } = require('./ollama');
const { sendChat } = require('./chat');
const { validateMessages } = require('./profile');
const groq = require('./groq');
const useGroq = Boolean(process.env.GROQ_API_KEY?.trim());

const ollamaUrl = (process.env.OLLAMA_URL || 'http://127.0.0.1:11434').replace(/\/+$/, '');
const model = process.env.OLLAMA_MODEL || 'llama3.2';
const apiKey = process.env.OLLAMA_API_KEY;
const maxRequestBytes = 32 * 1024;

function sendJson(response, statusCode, data) {
  response.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  response.end(JSON.stringify(data));
}

async function readJson(request) {
  const chunks = [];
  let bytes = 0;

  for await (const chunk of request) {
    bytes += chunk.length;
    if (bytes > maxRequestBytes) {
      const error = new Error('Request is too large.');
      error.statusCode = 413;
      throw error;
    }
    chunks.push(chunk);
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    const error = new Error('Request body must be valid JSON.');
    error.statusCode = 400;
    throw error;
  }
}

async function handleChat(request, response) {
  try {
    const body = await readJson(request);
    const messages = validateMessages(body);
    if (!messages) {
      sendJson(response, 400, { error: 'Please send a valid message to the assistant.' });
      return;
    }

    const localStream = (history, onToken) =>
      streamReply(history, { ollamaUrl, model, apiKey }, onToken);
    await sendChat(messages, response, useGroq ? groq.streamGroq : localStream);
  } catch (error) {
    if (response.headersSent) {
      response.write(
        `data: ${JSON.stringify({ error: error.message || 'The chat stream was interrupted.' })}\n\n`,
      );
      response.end();
      return;
    }
    if (error.statusCode) {
      sendJson(response, error.statusCode, { error: error.message });
      return;
    }
    console.error('Chat request failed:', error);
    sendJson(response, 500, { error: 'The chat service could not complete the request.' });
  }
}

module.exports = async function localApi(request, response) {
  const { pathname } = new URL(request.url, 'http://localhost');
  if (pathname === '/api/health' && request.method === 'GET') {
    sendJson(response, 200, {
      status: 'ok',
      provider: useGroq ? 'groq' : 'ollama',
      model: useGroq ? groq.model : model,
    });
    return;
  }
  if (pathname === '/api/chat' && request.method === 'POST') {
    await handleChat(request, response);
    return;
  }
  sendJson(response, 404, { error: 'API endpoint not found.' });
};
