<script setup lang="ts">
import { computed, ref } from 'vue'
import { AlertCircle } from 'lucide-vue-next'
import type { Extension } from '@codemirror/state'
import type { EditorView } from '@codemirror/view'
import JsonEditor from './JsonEditor.vue'
import FileUploadButton from './FileUploadButton.vue'
import UrlFetchInput from './UrlFetchInput.vue'

const props = defineProps<{
  label: string
  modelValue: string
  additionalExtensions?: Extension[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'editorReady': [view: EditorView]
  'lineClick': [lineNumber: number, lineContent: string]
}>()

// Reference to JsonEditor to get the EditorView
const jsonEditorRef = ref<InstanceType<typeof JsonEditor> | null>(null)

// Store the editor view when ready (for event emission)
const editorViewRef = ref<EditorView | null>(null)

function handleEditorReady(view: EditorView) {
  editorViewRef.value = view
  emit('editorReady', view)
}

// Expose the EditorView for parent components (App.vue)
// Always get fresh from the child ref in case it changed
defineExpose({
  get editorView() {
    // Try to get from child component's ref first (most up-to-date)
    const childView = jsonEditorRef.value?.editorView
    if (childView) {
      // If it's a ref, get its value
      return (childView as any).value ?? childView
    }
    // Fallback to our stored ref
    return editorViewRef.value
  }
})

interface ValidationResult {
  valid: boolean
  error: string | null
  line: number | null
  column: number | null
}

function validateJson(text: string): ValidationResult {
  if (!text.trim()) {
    return { valid: true, error: null, line: null, column: null }
  }
  try {
    JSON.parse(text)
    return { valid: true, error: null, line: null, column: null }
  } catch (e) {
    const error = e as SyntaxError
    const message = error.message
    let line = 1
    let column = 1
    
    // Try to extract position from error message
    const posMatch = message.match(/position\s+(\d+)/i)
    if (posMatch && text) {
      const pos = parseInt(posMatch[1], 10)
      const beforePos = text.substring(0, pos)
      line = (beforePos.match(/\n/g) || []).length + 1
      column = pos - beforePos.lastIndexOf('\n')
    }
    
    return {
      valid: false,
      error: message,
      line,
      column
    }
  }
}

const validation = computed(() => validateJson(props.modelValue))
</script>

<template>
  <div class="json-input-panel">
    <!-- Panel header: 36px, label + actions + status -->
    <div class="panel-header">
      <span class="panel-label">{{ label }}</span>
      <div class="panel-actions">
        <FileUploadButton @update:model-value="$emit('update:modelValue', $event)" />
        <UrlFetchInput @update:model-value="$emit('update:modelValue', $event)" />
      </div>
      <span 
        v-if="modelValue.trim()" 
        class="panel-status" 
        :class="{ valid: validation.valid, invalid: !validation.valid }"
      >
        {{ validation.valid ? 'Valid JSON' : 'Invalid' }}
      </span>
    </div>
    
    <!-- Editor area -->
    <div class="panel-editor">
      <JsonEditor
        ref="jsonEditorRef"
        :model-value="modelValue"
        :additional-extensions="additionalExtensions"
        @update:model-value="$emit('update:modelValue', $event)"
        @ready="handleEditorReady"
        @line-click="(lineNum, content) => $emit('lineClick', lineNum, content)"
      />
    </div>
    
    <!-- Error banner: only shown when invalid -->
    <div v-if="!validation.valid && validation.error" class="panel-error">
      <AlertCircle :size="16" />
      <span>Line {{ validation.line }}, Column {{ validation.column }}: {{ validation.error }}</span>
    </div>
  </div>
</template>

<style scoped>
.json-input-panel {
  display: flex;
  flex-direction: column;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
  overflow: hidden;
}

.panel-header {
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--spacing-md);
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
}

.panel-label {
  font-size: var(--text-xs);
  font-weight: 500;
  color: var(--color-text-muted);
}

.panel-actions {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
}

.panel-status {
  font-size: var(--text-xs);
}

.panel-status.valid {
  color: var(--color-success);
}

.panel-status.invalid {
  color: var(--color-error);
}

.panel-editor {
  flex: 1;
  min-height: 400px;
}

.panel-error {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  min-height: 40px;
  padding: var(--spacing-sm) var(--spacing-md);
  background: var(--color-error-bg);
  border-top: 1px solid var(--color-error);
  color: var(--color-error);
  font-size: var(--text-sm);
}
</style>
