<script setup lang="ts">
import { ref, computed } from 'vue'
import { Link, Loader2 } from 'lucide-vue-next'

const emit = defineEmits<{
  'update:modelValue': [content: string]
}>()

const expanded = ref(false)
const url = ref('')
const loading = ref(false)
const error = ref<string | null>(null)

const isValidUrl = computed(() => {
  return url.value.startsWith('http://') || url.value.startsWith('https://')
})

function toggleExpanded() {
  expanded.value = !expanded.value
  if (!expanded.value) {
    url.value = ''
    error.value = null
  }
}

async function fetchJson() {
  if (!isValidUrl.value || loading.value) return
  
  // Clear previous error
  error.value = null
  loading.value = true
  
  try {
    const response = await fetch(url.value)
    
    if (!response.ok) {
      error.value = `HTTP Error: ${response.status} ${response.statusText}`
      scheduleErrorClear()
      return
    }
    
    const text = await response.text()
    
    // Validate it's valid JSON
    try {
      JSON.parse(text)
    } catch {
      error.value = 'Response is not valid JSON'
      scheduleErrorClear()
      return
    }
    
    emit('update:modelValue', text)
    
    // Collapse after successful fetch
    expanded.value = false
    url.value = ''
  } catch (e) {
    // TypeError typically indicates network/CORS error
    if (e instanceof TypeError) {
      error.value = 'CORS blocked. Try a CORS proxy or download the file.'
    } else {
      error.value = e instanceof Error ? e.message : 'Failed to fetch URL'
    }
    scheduleErrorClear()
  } finally {
    loading.value = false
  }
}

function scheduleErrorClear() {
  setTimeout(() => {
    error.value = null
  }, 5000)
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && isValidUrl.value) {
    fetchJson()
  }
}
</script>

<template>
  <div class="url-fetch-container">
    <button
      class="url-toggle-button"
      type="button"
      @click="toggleExpanded"
      :title="expanded ? 'Close URL input' : 'Fetch JSON from URL'"
    >
      <Link :size="18" />
    </button>
    
    <div v-if="expanded" class="url-input-wrapper">
      <input
        v-model="url"
        type="url"
        placeholder="https://..."
        class="url-input"
        :disabled="loading"
        @keydown="handleKeydown"
      />
      <button
        class="fetch-button"
        type="button"
        :disabled="!isValidUrl || loading"
        :class="{ valid: isValidUrl && !loading }"
        @click="fetchJson"
      >
        <Loader2 v-if="loading" :size="14" class="spin" />
        <span v-else>Fetch</span>
      </button>
    </div>
    
    <div v-if="error" class="error-message">
      {{ error }}
    </div>
  </div>
</template>

<style scoped>
.url-fetch-container {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  position: relative;
}

.url-toggle-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  background: transparent;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: background 150ms ease, border-color 150ms ease;
}

.url-toggle-button:hover {
  background: var(--color-bg);
  border-color: var(--color-border);
}

.url-toggle-button:focus {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.url-input-wrapper {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
}

.url-input {
  width: 200px;
  height: 28px;
  padding: 0 var(--spacing-sm);
  font-size: var(--text-xs);
  font-family: var(--font-sans);
  color: var(--color-text);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  transition: border-color 150ms ease;
}

.url-input:focus {
  outline: none;
  border-color: var(--color-accent);
}

.url-input::placeholder {
  color: var(--color-text-muted);
}

.url-input:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.fetch-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 28px;
  padding: 0 var(--spacing-sm);
  font-size: var(--text-xs);
  font-family: var(--font-sans);
  font-weight: 500;
  color: var(--color-text-muted);
  background: transparent;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all 150ms ease;
}

.fetch-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.fetch-button.valid {
  color: white;
  background: var(--color-accent);
  border-color: var(--color-accent);
}

.fetch-button.valid:hover {
  background: var(--color-accent-hover);
  border-color: var(--color-accent-hover);
}

.fetch-button:focus {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.error-message {
  position: absolute;
  top: 100%;
  left: 0;
  margin-top: var(--spacing-xs);
  max-width: 250px;
  padding: var(--spacing-xs) var(--spacing-sm);
  font-size: var(--text-xs);
  color: var(--color-error);
  background: var(--color-error-bg);
  border: 1px solid var(--color-error);
  border-radius: var(--radius-sm);
  white-space: normal;
  z-index: 10;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.spin {
  animation: spin 1s linear infinite;
}
</style>
