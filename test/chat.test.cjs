const { test, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const chat = require('../api/chat');
const originalKey = process.env.GROQ_API_KEY;
const originalFetch = global.fetch;

afterEach(() => {
  if (originalKey === undefined) delete process.env.GROQ_API_KEY;
  else process.env.GROQ_API_KEY = originalKey;
  global.fetch = originalFetch;
});

async function ask(question = 'What does Yemi build?') {
  const events = [];
  const response = {
    setHeader() {},
    write(data) {
      events.push(JSON.parse(data.slice(6)));
    },
    end() {
      this.finished = true;
    },
  };
  await chat(
    { method: 'POST', body: { messages: [{ role: 'user', content: question }] } },
    response,
  );
  assert.ok(response.finished);
  return events;
}

test('Groq streaming handles split UTF-8, CRLF and non-content chunks', async () => {
  process.env.GROQ_API_KEY = 'test-only';
  let request;
  global.fetch = async (url, options) => {
    request = { url, ...options };
    const bytes = new TextEncoder().encode(
      'data: {"choices":[{"delta":{"role":"assistant"}}]}\r\n\r\ndata: {"choices":[{"delta":{"content":"Yemi’s apps"}}]}\n\ndata: [DONE]\n\n',
    );
    return new Response(
      new ReadableStream({
        start(controller) {
          for (const byte of bytes) controller.enqueue(Uint8Array.of(byte));
          controller.close();
        },
      }),
    );
  };
  assert.deepEqual(await ask(), [{ token: 'Yemi’s apps' }, { done: true }]);
  assert.equal(request.url, 'https://api.groq.com/openai/v1/chat/completions');
  assert.equal(request.headers.Authorization, 'Bearer test-only');
  assert.equal(JSON.parse(request.body).messages[0].role, 'system');
});

test('missing configuration stays offline', async () => {
  delete process.env.GROQ_API_KEY;
  let calls = 0;
  global.fetch = () => {
    calls++;
  };
  const events = await ask();
  assert.match(events[0].token, /From Yemi’s portfolio.*AI Engineer/);
  assert.deepEqual(events[1], { done: true });
  assert.equal(calls, 0);
});

test('quota exhaustion returns relevant profile facts for common questions', async () => {
  process.env.GROQ_API_KEY = 'test-only';
  global.fetch = async () => new Response('provider error', { status: 429 });
  for (const [question, expected] of [
    ['What technologies does Yemi use?', /TypeScript/],
    ['Tell me about Yemi’s experience', /Neotalent/],
    ['What projects has he worked on?', /AskYourPDF/],
    ['Contact Yemi', /yahoo.com/],
  ]) {
    const events = await ask(question);
    assert.match(events[0].token, expected);
    assert.deepEqual(events[1], { done: true });
  }
});

test('interrupted output ends with a retryable error', async () => {
  process.env.GROQ_API_KEY = 'test-only';
  global.fetch = async () =>
    new Response('data: {"choices":[{"delta":{"content":"Partial"}}]}\n\n');
  const events = await ask();
  assert.equal(events.length, 2);
  assert.match(events[1].error, /interrupted/);
});
