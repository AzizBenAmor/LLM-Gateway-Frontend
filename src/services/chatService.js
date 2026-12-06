import { request } from './api'
import { CONVERSATIONS } from '@/mock/conversations'

const FAKE_REPLIES = [
  'This is a static reply. Once the backend is connected, the selected model will answer here.',
  'Good question! The gateway will route this to a healthy provider for the chosen model alias.',
  'Mock response: your message was received and token usage was recorded for your team.',
]

export function listConversations() {
  return request(() => CONVERSATIONS.map(({ messages, ...conversation }) => conversation))
}

export function getConversation(id) {
  return request(() => CONVERSATIONS.find((c) => c.id === id) ?? null)
}

export function createConversation(title = 'New conversation') {
  const now = new Date().toISOString()
  return request(() => ({ id: `c${Date.now()}`, title, created_at: now, updated_at: now, messages: [] }), { delay: 100 })
}

// Returns the assistant message. `model` is FAST or SMART.
export function sendMessage(conversationId, content, model) {
  const start = Date.now()
  const reply = FAKE_REPLIES[Math.floor(Math.random() * FAKE_REPLIES.length)]
  return request(() => ({
    id: `m${Date.now()}`,
    conversation_id: conversationId,
    role: 'assistant',
    content: `[${model}] ${reply}`,
    token_count: Math.ceil(content.length / 4) + (model === 'SMART' ? 240 : 90),
    response_time: Date.now() - start,
    status: 'succeeded',
    created_at: new Date().toISOString(),
  }), { delay: model === 'SMART' ? 1200 : 600 })
}
