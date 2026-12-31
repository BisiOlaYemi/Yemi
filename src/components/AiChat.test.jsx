import { fireEvent, render, screen } from '@testing-library/react';
import AiChat from './AiChat';

const originalFetch = global.fetch;

afterEach(() => {
  global.fetch = originalFetch;
});

test('handles a plain-text proxy failure and retries the question once', async () => {
  const json = jest.fn();
  global.fetch = jest.fn().mockResolvedValue({
    ok: false,
    status: 500,
    headers: { get: () => 'text/plain' },
    text: async () => 'Proxy error: ECONNREFUSED',
    json,
  });

  render(<AiChat />);
  fireEvent.click(screen.getByLabelText("Ask Yemi's AI assistant"));
  fireEvent.click(screen.getByText('What does Yemi build?'));

  await screen.findByText(/temporarily unavailable/);
  expect(json).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText('Try again'));
  await screen.findByText(/temporarily unavailable/);
  expect(global.fetch).toHaveBeenCalledTimes(2);
  const retry = JSON.parse(global.fetch.mock.calls[1][1].body);
  expect(retry.messages.filter(({ role }) => role === 'user')).toEqual([
    { role: 'user', content: 'What does Yemi build?' },
  ]);
});
