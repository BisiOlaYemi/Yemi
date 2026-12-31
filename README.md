# Yemi Ogunrinde — portfolio

React portfolio with an AI assistant that answers questions about Yemi's engineering experience, projects, and technologies.

## Production chat on Vercel

The server-side function in `api/chat.js` streams Groq responses to the portfolio. Set `GROQ_API_KEY` in the Vercel project's Production environment and deploy the updated code. Add the key to Preview only if you want preview deployments to use it too. Keep it out of Git and client-side variables such as `REACT_APP_*`.

The default model is `openai/gpt-oss-20b`. The optional `GROQ_MODEL` variable selects a different compatible model. Check [Groq's rate limits](https://console.groq.com/docs/rate-limits) for your account. The function uses the plan associated with your key.

When the key is missing or Groq fails before the first token, visitors receive a labeled answer from the portfolio profile. If streaming stops partway through, visitors can retry. Run `node --test test/chat.test.cjs` for offline checks.

## Run locally

To use Groq, put `GROQ_API_KEY` in the ignored `.env.local` file and restart `npm start`. For the standalone Node server, use the shell environment or `.env`.

Without a Groq key, development uses [Ollama](https://ollama.com/download). Choose a model installed on your machine and set `OLLAMA_MODEL` in `.env`. For example, to use the default model run:

```sh
ollama pull llama3.2
```

Keep the Ollama app running or run `ollama serve` when using a local model.

```sh
npm start
```

Open [http://localhost:3000](http://localhost:3000). The development server handles `/api/chat` directly. Visit [the health endpoint](http://localhost:3000/api/health) to check which model is configured. This endpoint checks the API configuration only.

## Other scripts

- `npm run server` — serve the production build and local API together on port 3001.

- `npm run build` — build the React frontend.
- `npm test` — run the React test suite.
