# LLM Gateway — Frontend

Vue 3 + Vite + Vue Router. Static for now: all data comes from `src/mock/`.

```bash
npm install
npm run dev      # http://localhost:5173 — any username/password logs in
npm run build
```

## Structure

```
src/
  router/        routes + auth guard
  assets/        global CSS (variables, .input, .card)
  mock/          static data shaped like the backend's to_dict() output
  services/      the only layer that talks to the API (api.js = shared request helper)
  composables/   shared state & logic: useAuth, useChat, useUsage, useErrorModal
  utils/         format.js (numbers, dates, durations), errors.js (error types + HTTP mapping)
  layouts/       AppLayout (top nav)
  views/         LoginView, ChatView, UsageView
  components/
    common/      BaseButton, BaseModal, ProgressBar, StatCard
    chat/        ConversationList, MessageList, MessageBubble, MessageComposer, ModelSelect
    errors/      ErrorModal (single global modal driven by useErrorModal)
```

## Error modals

`RATE_LIMIT`, `TOKEN_PER_MINUTE`, `TIMEOUT`, `PROVIDER_ERROR`, `INSUFFICIENT_TOKENS`.
In dev mode, the chat page has a **Simulate error…** dropdown to preview each one.

## Connecting the backend

1. Replace the body of `request()` in `src/services/api.js` with `fetch` (example in the comment).
2. Point each service (`authService`, `chatService`, `usageService`) at the real endpoints.
3. Have the backend return `{ code: "RATE_LIMIT" | ... }` on errors (or rely on the HTTP status mapping in `utils/errors.js`).
4. Delete `src/mock/`.
