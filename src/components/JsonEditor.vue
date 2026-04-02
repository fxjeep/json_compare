<script setup lang="ts">
import { computed, inject, ref, type Ref } from 'vue'
import { Codemirror } from 'vue-codemirror'
import { json } from '@codemirror/lang-json'
import { oneDark } from '@codemirror/theme-one-dark'
import { EditorView } from '@codemirror/view'
import type { Extension, EditorState } from '@codemirror/state'
import type { Theme } from '@/composables/useTheme'

const props = withDefaults(defineProps<{
  modelValue: string
  placeholder?: string
  additionalExtensions?: Extension[]
}>(), {
  placeholder: 'Paste or type JSON here',
  additionalExtensions: () => []
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'ready': [view: EditorView]
  'lineClick': [lineNumber: number, lineContent: string]
}>()

const theme = inject<Ref<Theme>>('theme')

// Store the EditorView when ready event fires
const editorView = ref<EditorView | null>(null)

// Handle the ready event from vue-codemirror
function handleReady(payload: { view: EditorView; state: EditorState; container: HTMLDivElement }) {
  editorView.value = payload.view
  emit('ready', payload.view)
  
  // Add click handler to detect line clicks
  payload.container.addEventListener('click', (event) => {
    const view = editorView.value
    if (!view) return
    
    // Get the position from the click coordinates
    const pos = view.posAtCoords({ x: event.clientX, y: event.clientY })
    if (pos === null) return
    
    // Get the line at this position
    const line = view.state.doc.lineAt(pos)
    emit('lineClick', line.number, line.text)
  })
}

// Expose the EditorView for parent components
defineExpose({
  editorView
})

// Light mode theme styling
const lightTheme = EditorView.theme({
  '&': { backgroundColor: '#FFFFFF' },
  '.cm-content': { color: '#171717' },
  '.cm-gutters': { backgroundColor: '#FAFAFA', color: '#A3A3A3' },
  '.cm-activeLine': { backgroundColor: '#F5F5F5' },
  '.cm-selectionBackground': { backgroundColor: '#BFDBFE' },
  '.cm-cursor': { borderLeftColor: '#171717' },
  // Light mode JSON syntax
  '.cm-string': { color: '#16A34A' },
  '.cm-number': { color: '#2563EB' },
  '.cm-bool': { color: '#9333EA' },
  '.cm-null': { color: '#9333EA' },
  '.cm-propertyName': { color: '#171717' },
  '.cm-punctuation': { color: '#525252' }
}, { dark: false })

// Extensions based on current theme + additional extensions
const extensions = computed(() => {
  const baseExtensions: Extension[] = [json()]
  
  if (theme?.value === 'dark') {
    baseExtensions.push(oneDark as Extension)
  } else {
    baseExtensions.push(lightTheme as Extension)
  }
  
  // Add any additional extensions (like diff decorations)
  if (props.additionalExtensions && props.additionalExtensions.length > 0) {
    console.log('[JsonEditor] Adding', props.additionalExtensions.length, 'additional extensions:', props.additionalExtensions)
    baseExtensions.push(...props.additionalExtensions)
  }
  
  console.log('[JsonEditor] Total extensions:', baseExtensions.length, 'extensions array:', baseExtensions)
  return baseExtensions
})
</script>

<template>
  <div class="json-editor">
    <Codemirror
      :model-value="modelValue"
      :extensions="extensions"
      :placeholder="placeholder"
      :style="{ height: '100%' }"
      @update:model-value="$emit('update:modelValue', $event)"
      @ready="handleReady"
    />
  </div>
</template>

<style scoped>
.json-editor {
  height: 100%;
  font-family: var(--font-mono);
  font-size: var(--text-sm);
}

.json-editor :deep(.cm-editor) {
  height: 100%;
}

.json-editor :deep(.cm-scroller) {
  overflow: auto;
}

/* Diff highlighting styles - applied via CodeMirror line decorations */
.json-editor :deep(.cm-line.cm-diff-added),
.json-editor :deep(.cm-diff-added) {
  background-color: rgba(34, 197, 94, 0.25) !important;
}

.json-editor :deep(.cm-line.cm-diff-removed),
.json-editor :deep(.cm-diff-removed) {
  background-color: rgba(239, 68, 68, 0.25) !important;
}

.json-editor :deep(.cm-line.cm-diff-changed),
.json-editor :deep(.cm-diff-changed) {
  background-color: rgba(234, 179, 8, 0.25) !important;
}

/* Diff gutter markers */
.json-editor :deep(.cm-diff-gutter) {
  width: 20px;
}

.json-editor :deep(.cm-diff-gutter-marker) {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  font-family: monospace;
  font-size: 12px;
  font-weight: bold;
}

.json-editor :deep(.cm-diff-gutter-added) {
  color: #22c55e;
}

.json-editor :deep(.cm-diff-gutter-removed) {
  color: #ef4444;
}

.json-editor :deep(.cm-diff-gutter-changed) {
  color: #eab308;
}
</style>
