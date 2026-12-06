<script setup>
import { onMounted } from 'vue'
import AppLayout from '@/layouts/AppLayout.vue'
import ConversationList from '@/components/chat/ConversationList.vue'
import MessageList from '@/components/chat/MessageList.vue'
import MessageComposer from '@/components/chat/MessageComposer.vue'
import ModelSelect from '@/components/chat/ModelSelect.vue'
import { useChat } from '@/composables/useChat'
import { useErrorModal } from '@/composables/useErrorModal'
import { ERROR_TYPES } from '@/utils/errors'

const {
  conversations, current, messages, selectedModel, sending, loading, models,
  loadConversations, selectConversation, newConversation, send,
} = useChat()
const { showError } = useErrorModal()

// Dev-only helper to preview every error modal while the backend is not ready.
const isDev = import.meta.env.DEV
const errorCodes = Object.keys(ERROR_TYPES).filter((code) => code !== 'UNKNOWN')
function simulate(e) {
  if (e.target.value) showError(e.target.value)
  e.target.value = ''
}

onMounted(loadConversations)
</script>

<template>
  <AppLayout>
    <div class="chat">
      <ConversationList
        :conversations="conversations"
        :active-id="current?.id"
        :loading="loading"
        @select="selectConversation"
        @new="newConversation"
      />
      <section class="main">
        <header class="toolbar">
          <h2>{{ current?.title ?? 'New conversation' }}</h2>
          <select v-if="isDev" class="input dev" @change="simulate">
            <option value="">Simulate error…</option>
            <option v-for="code in errorCodes" :key="code" :value="code">{{ ERROR_TYPES[code].title }}</option>
          </select>
          <ModelSelect v-model="selectedModel" :models="models" />
        </header>
        <MessageList :messages="messages" :typing="sending" />
        <footer class="footer">
          <MessageComposer :sending="sending" @send="send" />
        </footer>
      </section>
    </div>
  </AppLayout>
</template>

<style scoped>
.chat { display: flex; height: 100%; }
.main { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 24px;
  border-bottom: 1px solid var(--border);
}
.toolbar h2 { flex: 1; font-size: 1rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dev { width: auto; padding: 6px 10px; border-style: dashed; color: var(--warning); cursor: pointer; }
.footer { padding: 16px 24px 20px; border-top: 1px solid var(--border); }
</style>
