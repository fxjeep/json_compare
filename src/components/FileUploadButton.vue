<script setup lang="ts">
import { ref } from 'vue'
import { Upload } from 'lucide-vue-next'

const emit = defineEmits<{
  'update:modelValue': [content: string]
}>()

const fileInputRef = ref<HTMLInputElement | null>(null)

function triggerFileInput() {
  fileInputRef.value?.click()
}

function handleFileSelect(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  
  if (!file) return
  
  // Check file extension
  const fileName = file.name.toLowerCase()
  if (!fileName.endsWith('.json')) {
    console.warn('FileUploadButton: Selected file is not a .json file:', fileName)
    input.value = '' // Reset input
    return
  }
  
  const reader = new FileReader()
  
  reader.onload = (e) => {
    const content = e.target?.result as string
    emit('update:modelValue', content)
  }
  
  reader.onerror = () => {
    console.warn('FileUploadButton: Error reading file:', file.name)
  }
  
  reader.readAsText(file)
  
  // Reset input so same file can be selected again
  input.value = ''
}
</script>

<template>
  <button
    class="upload-button"
    type="button"
    @click="triggerFileInput"
    title="Upload JSON file"
  >
    <Upload :size="18" />
    <span>Upload</span>
    <input
      ref="fileInputRef"
      type="file"
      accept=".json,application/json"
      class="file-input-hidden"
      @change="handleFileSelect"
    />
  </button>
</template>

<style scoped>
.upload-button {
  display: inline-flex;
  align-items: center;
  gap: var(--spacing-xs);
  height: 28px;
  padding: 4px 8px;
  font-size: var(--text-xs);
  font-family: var(--font-sans);
  font-weight: 500;
  color: var(--color-text-muted);
  background: transparent;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: background 150ms ease, border-color 150ms ease;
}

.upload-button:hover {
  background: var(--color-bg);
  border-color: var(--color-border);
}

.upload-button:focus {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.file-input-hidden {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
  opacity: 0;
  pointer-events: none;
}
</style>
