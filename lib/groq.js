const { profileContext } = require('./profile');

const model = process.env.GROQ_MODEL?.trim() || 'openai/gpt-oss-20b';

async function streamGroq(messages, onToken) {
  const key = process.env.GROQ_API_KEY?.trim();
  if (!key) throw new Error('Missing Groq configuration');
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + key,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'system', content: profileContext }, ...messages],
      stream: true,
      max_completion_tokens: 768,
      ...(model.startsWith('openai/gpt-oss-') && { reasoning_effort: 'low' }),
    }),
    signal: AbortSignal.timeout(25000),
  });
  if (!response.ok || !response.body) {
    throw new Error('Groq HTTP ' + response.status);
  }

  // Events and UTF-8 characters may cross network chunks.
  let buffer = '';
  for await (const chunk of response.body.pipeThrough(new TextDecoderStream())) {
    buffer += chunk;
    const lines = buffer.split('\n');
    buffer = lines.pop();
    for (const line of lines) {
      if (!line.startsWith('data:')) continue;
      const data = line.slice(5).trim();
      if (data === '[DONE]') return;
      const event = JSON.parse(data);
      if (event.error) throw new Error('Groq stream error');
      const token = event.choices?.[0]?.delta?.content;
      if (typeof token === 'string' && token) onToken(token);
    }
  }
  throw new Error('Incomplete Groq stream');
}

module.exports = { model, streamGroq };
