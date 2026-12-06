// Mirrors Conversation.to_dict() and Message.to_dict() from the backend.
const now = Date.now()
const ago = (minutes) => new Date(now - minutes * 60000).toISOString()

const msg = (id, role, content, minutes, extra = {}) => ({
  id,
  role,
  content,
  token_count: role === 'assistant' ? 120 + content.length : Math.ceil(content.length / 4),
  response_time: role === 'assistant' ? 1240 : null,
  status: 'succeeded',
  created_at: ago(minutes),
  ...extra,
})

export const CONVERSATIONS = [
  {
    id: 'c1',
    title: 'Explain rate limiting',
    created_at: ago(30),
    updated_at: ago(28),
    messages: [
      msg('m1', 'user', 'What is rate limiting in an API gateway?', 30),
      msg('m2', 'assistant', 'Rate limiting caps how many requests a client can make in a time window. It protects upstream providers from overload and keeps usage fair across teams.', 29),
    ],
  },
  {
    id: 'c2',
    title: 'SQL query optimization',
    created_at: ago(60 * 5),
    updated_at: ago(60 * 5 - 3),
    messages: [
      msg('m3', 'user', 'How can I speed up a slow JOIN on two large tables?', 300),
      msg('m4', 'assistant', 'Start by adding indexes on the join columns, then check the query plan with EXPLAIN ANALYZE to confirm the indexes are used.', 299, { response_time: 2310 }),
      msg('m5', 'user', 'And if it still uses a sequential scan?', 298),
      msg('m6', 'assistant', 'The provider did not answer in time.', 297, { status: 'failed', token_count: 0 }),
    ],
  },
  {
    id: 'c3',
    title: 'Vue composables',
    created_at: ago(60 * 26),
    updated_at: ago(60 * 26),
    messages: [
      msg('m7', 'user', 'When should I use a composable instead of Pinia?', 1560),
      msg('m8', 'assistant', 'Use a composable for small shared state and logic. Reach for Pinia when you need devtools, plugins, or many interdependent stores.', 1559),
    ],
  },
  {
    id: 'c4',
    title: 'Python async basics',
    created_at: ago(60 * 72),
    updated_at: ago(60 * 72),
    messages: [
      msg('m9', 'user', 'What does await actually do?', 4320),
      msg('m10', 'assistant', 'await pauses the current coroutine until the awaited task finishes, letting the event loop run other work in the meantime.', 4319),
    ],
  },
]
