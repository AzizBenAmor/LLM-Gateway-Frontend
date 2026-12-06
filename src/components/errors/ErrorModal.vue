<script setup>
import BaseModal from '@/components/common/BaseModal.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import { useErrorModal } from '@/composables/useErrorModal'

const { error, closeError } = useErrorModal()
</script>

<template>
  <BaseModal v-if="error" :title="error.title" @close="closeError">
    <template #icon>
      <div class="icon">{{ error.icon }}</div>
    </template>
    <p>{{ error.message }}</p>
    <template #actions>
      <BaseButton @click="closeError">Got it</BaseButton>
    </template>
  </BaseModal>
</template>

<style scoped>
.icon {
  width: 56px;
  height: 56px;
  margin: 0 auto;
  display: grid;
  place-items: center;
  font-size: 1.6rem;
  border-radius: 50%;
  background: rgba(255, 107, 107, 0.12);
  color: var(--danger);
}
</style>
