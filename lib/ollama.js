const { profileContext } = require('./profile');

class OllamaError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.name = 'OllamaError';
    this.statusCode = statusCode;
  }
}

async function streamReply(messages, { ollamaUrl, model, apiKey }, onToken) {
  if (!ollamaUrl || !model) {
    throw new OllamaError(500, 'Ollama is not configured on the server.');
  }

  let host;
  try {
    host = new URL(ollamaUrl).hostname;
  } catch {
    throw new OllamaError(500, 'OLLAMA_URL must be a valid URL.');
  }

  if ((host === 'ollama.com' || host.endsWith('.ollama.com')) && !apiKey) {
    throw new OllamaError(
      503,
      'Ollama Cloud needs an API key. Set OLLAMA_API_KEY in your server environment.'
    );
  }

  let ollamaResponse;
  try {
    ollamaResponse = await fetch(`${ollamaUrl.replace(/\/+$/, '')}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
      },
      body: JSON.stringify({
        model,
        stream: true,
        messages: [{ role: 'system', content: profileContext }, ...messages],
        options: { temperature: 0.3 },
      }),
      signal: AbortSignal.timeout(45_000),
    });
  } catch (error) {
    console.error('Could not connect to Ollama:', error);
    const isTimeout = error.name === 'TimeoutError';
    throw new OllamaError(
      isTimeout ? 504 : 503,
      isTimeout
        ? 'Ollama took too long to respond. Please try again.'
        : 'Could not reach the configured Ollama API. Check OLLAMA_URL and try again.'
    );
  }

  if (!ollamaResponse.ok) {
    let errorBody;
    try {
      errorBody = await ollamaResponse.json();
    } catch {
      errorBody = {};
    }
    console.error(`Ollama returned ${ollamaResponse.status}: ${errorBody.error || 'unknown error'}`);
    if (ollamaResponse.status === 401 || ollamaResponse.status === 403) {
      throw new OllamaError(
        502,
        'Ollama rejected its API key. Check OLLAMA_API_KEY in your server environment.'
      );
    }
    if (ollamaResponse.status === 429) {
      throw new OllamaError(429, 'Ollama Cloud is busy or its free usage limit has been reached. Try again later.');
    }
    if (ollamaResponse.status === 404) {
      throw new OllamaError(502, `Ollama could not find model "${model}". Check OLLAMA_MODEL.`);
    }
    throw new OllamaError(
      502,
      errorBody.error || 'Ollama could not generate a reply. Check your model and account usage.'
    );
  }

  if (!ollamaResponse.body) {
    throw new OllamaError(502, 'Ollama did not return a response stream. Please try again.');
  }

  const reader = ollamaResponse.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let hasContent = false;

  const readLine = async (line) => {
    if (!line.trim()) return;
    let result;
    try {
      result = JSON.parse(line);
    } catch (error) {
      console.error('Ollama returned an invalid stream event:', error);
      throw new OllamaError(502, 'Ollama returned an invalid response stream. Please try again.');
    }

    if (result.error) {
      console.error('Ollama stream error:', result.error);
      throw new OllamaError(502, result.error);
    }

    const token = result.message?.content;
    if (typeof token === 'string' && token.length > 0) {
      hasContent = true;
      onToken(token);
    }
  };

  try {
    while (true) {
      const { done, value } = await reader.read();
      buffer += decoder.decode(value, { stream: !done });
      const lines = buffer.split('\n');
      buffer = lines.pop();
      for (const line of lines) await readLine(line);
      if (done) break;
    }
    if (buffer.trim()) await readLine(buffer);
  } catch (error) {
    await reader.cancel(error).catch(() => {});
    throw error;
  } finally {
    reader.releaseLock();
  }

  if (!hasContent) {
    console.error('Ollama returned an empty chat response.');
    throw new OllamaError(502, 'Ollama returned an empty reply. Please try again.');
  }

  return true;
}

module.exports = { streamReply };
