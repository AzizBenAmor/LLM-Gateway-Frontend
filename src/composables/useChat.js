import { ref, computed } from 'vue'
import * as chatService from '@/services/chatService'
import { MODELS } from '@/mock/models'
import { useUsage } from './useUsage'
import { useErrorModal } from './useErrorModal'

const conversations = ref([])
const current = ref(null)
const selectedModel = ref(MODELS[0].value)
const sending = ref(false)
const loading = ref(false)
// Loaded conversations, so switching back keeps messages sent this session.
const cache = new Map()

export function useChat() {
  const { tokensLeft, loadUsage, addSpent } = useUsage()
  const { showError } = useErrorModal()

  const messages = computed(() => current.value?.messages ?? [])

  async function loadConversations() {
    loading.value = true
    try {
      conversations.value = await chatService.listConversations()
      if (!current.value && conversations.value.length) await selectConversation(conversations.value[0].id)
    } catch (e) {
      showError(e)
    } finally {
      loading.value = false
    }
  }

  async function selectConversation(id) {
    if (current.value?.id === id) return
    if (!cache.has(id)) cache.set(id, await chatService.getConversation(id))
    current.value = cache.get(id)
    cache.set(id, current.value) // store the reactive version
  }

  async function newConversation() {
    const conversation = await chatService.createConversation()
    conversations.value.unshift({ ...conversation, messages: undefined })
    current.value = conversation
    cache.set(conversation.id, current.value)
  }

  async function send(content) {
    const text = content.trim()
    if (!text || sending.value) return
    await loadUsage()
    if (tokensLeft.value <= 0) return showError('INSUFFICIENT_TOKENS')
    if (!current.value) await newConversation()

    const conversation = current.value
    conversation.messages.push({
      id: `local-${Date.now()}`,
      role: 'user',
      content: text,
      token_count: Math.ceil(text.length / 4),
      status: 'succeeded',
      created_at: new Date().toISOString(),
    })
    renameIfNew(conversation, text)

    sending.value = true
    try {
      const reply = await chatService.sendMessage(conversation.id, text, selectedModel.value)
      conversation.messages.push(reply)
      addSpent(reply.token_count)
    } catch (e) {
      showError(e)
    } finally {
      sending.value = false
    }
  }

  // Use the first message as the title of a brand new conversation.
  function renameIfNew(conversation, text) {
    if (conversation.messages.length !== 1) return
    conversation.title = text.length > 40 ? `${text.slice(0, 40)}…` : text
    const item = conversations.value.find((c) => c.id === conversation.id)
    if (item) item.title = conversation.title
  }

  return {
    conversations, current, messages, selectedModel, sending, loading, models: MODELS,
    loadConversations, selectConversation, newConversation, send,
  }
}
