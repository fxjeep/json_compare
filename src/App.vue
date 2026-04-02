<script setup lang="ts">
import { ref, computed, provide, watch, onMounted, nextTick } from 'vue'
import { useTheme } from '@/composables/useTheme'
import { useJsonDiff } from '@/composables/useJsonDiff'
import { createDiffExtension, deltaToLineInfo, updateDiffLines, clearDiffLines } from '@/composables/useDiffDecorations'
import { useSyncedScroll } from '@/composables/useSyncedScroll'
import { useDiffNavigation } from '@/composables/useDiffNavigation'
import type { DiffResult } from '@/types/diff'
import { Sun, Moon } from 'lucide-vue-next'
import JsonInputPanel from './components/JsonInputPanel.vue'
import CompareToolbar from './components/CompareToolbar.vue'
import LineComparePanel from './components/LineComparePanel.vue'

const { theme, toggleTheme } = useTheme()

// Provide theme to child components (JsonEditor needs it)
provide('theme', theme)

// State for both JSON editors
const leftJson = ref('')
const rightJson = ref('')

// Panel refs to access EditorView
const leftPanelRef = ref<InstanceType<typeof JsonInputPanel> | null>(null)
const rightPanelRef = ref<InstanceType<typeof JsonInputPanel> | null>(null)

// Editor views (will be populated when editors are ready)
// Using 'any' because vue-codemirror's EditorView type differs from @codemirror/view
const leftEditorView = ref<any>(null)
const rightEditorView = ref<any>(null)

// Handlers for when editors become ready
function handleLeftEditorReady(view: any) {
  console.log('[Diff] Left editor ready', view)
  leftEditorView.value = view
}

function handleRightEditorReady(view: any) {
  console.log('[Diff] Right editor ready', view)
  rightEditorView.value = view
}

// Fallback: try to get editor views from panel refs after mount
onMounted(() => {
  nextTick(() => {
    setTimeout(() => {
      if (!leftEditorView.value && leftPanelRef.value) {
        leftEditorView.value = leftPanelRef.value.editorView
        console.log('[Diff] Got left editor from ref:', !!leftEditorView.value)
      }
      if (!rightEditorView.value && rightPanelRef.value) {
        rightEditorView.value = rightPanelRef.value.editorView
        console.log('[Diff] Got right editor from ref:', !!rightEditorView.value)
      }
    }, 200)
  })
})

// Comparison state
const sortKeys = ref(false)
const isComparing = ref(false)
const diffResult = ref<DiffResult | null>(null)
const { compare, formatJson } = useJsonDiff()

// Line comparison state (for click-to-compare feature)
const selectedLineNumber = ref<number | null>(null)
const selectedLeftLine = ref<string | null>(null)
const selectedRightLine = ref<string | null>(null)

// Diff extension for both editors (created once)
const diffExtension = createDiffExtension()

// Setup synchronized scrolling (only when comparing)
useSyncedScroll(leftEditorView, rightEditorView, isComparing)

// Setup diff navigation (keyboard shortcuts F7/F8)
const { 
  currentPosition: currentDiffPosition, 
  totalDiffs, 
  nextDiff, 
  prevDiff 
} = useDiffNavigation({
  leftView: leftEditorView,
  rightView: rightEditorView,
  isActive: isComparing
})

// Can compare when both panels have valid JSON
const canCompare = computed(() => {
  if (!leftJson.value.trim() || !rightJson.value.trim()) return false
  try {
    JSON.parse(leftJson.value)
    JSON.parse(rightJson.value)
    return true
  } catch {
    return false
  }
})

// Debounce helper
function debounce<T extends (...args: unknown[]) => void>(fn: T, delay: number): T {
  let timeoutId: ReturnType<typeof setTimeout>
  return ((...args: unknown[]) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => fn(...args), delay)
  }) as T
}

// Apply diff highlighting to both editors
function applyDiffHighlighting() {
  if (!diffResult.value) {
    console.log('[Diff] No diff result')
    return
  }
  
  // Get fresh editor views from panel refs (they may have changed)
  const leftView = leftPanelRef.value?.editorView
  const rightView = rightPanelRef.value?.editorView
  
  if (!leftView || !rightView) {
    console.log('[Diff] Editors not ready, retrying...', {
      left: !!leftView,
      right: !!rightView,
      leftPanel: !!leftPanelRef.value,
      rightPanel: !!rightPanelRef.value
    })
    // Editors not ready yet, retry after a delay
    setTimeout(() => applyDiffHighlighting(), 100)
    return
  }

  // Update our refs with fresh views
  leftEditorView.value = leftView
  rightEditorView.value = rightView

  const leftLines = deltaToLineInfo(diffResult.value.delta, diffResult.value.leftFormatted, 'left')
  const rightLines = deltaToLineInfo(diffResult.value.delta, diffResult.value.rightFormatted, 'right')

  console.log('[Diff] Applying highlights:', {
    delta: diffResult.value.delta,
    leftLines,
    rightLines,
    leftFormatted: diffResult.value.leftFormatted.substring(0, 200)
  })

  updateDiffLines(leftView, leftLines)
  updateDiffLines(rightView, rightLines)
}

// Clear diff highlighting from both editors
function clearDiffHighlighting() {
  if (leftEditorView.value) {
    clearDiffLines(leftEditorView.value)
  }
  if (rightEditorView.value) {
    clearDiffLines(rightEditorView.value)
  }
}

function handleCompare() {
  const result = compare(leftJson.value, rightJson.value, sortKeys.value)
  if (result) {
    diffResult.value = result
    isComparing.value = true
    
    // Update editor content to formatted JSON so line numbers align with diff
    // This ensures deltaToLineInfo can correctly map changes to line numbers
    leftJson.value = result.leftFormatted
    rightJson.value = result.rightFormatted
    
    // Apply diff highlighting after a short delay to ensure editors have updated
    setTimeout(() => {
      applyDiffHighlighting()
    }, 100)
  }
}

function handleClearDiff() {
  isComparing.value = false
  diffResult.value = null
  clearDiffHighlighting()
}

function handleFormat() {
  const leftFormatted = formatJson(leftJson.value)
  const rightFormatted = formatJson(rightJson.value)
  if (leftFormatted) leftJson.value = leftFormatted
  if (rightFormatted) rightJson.value = rightFormatted
  
  // If comparing, re-run comparison after format
  if (isComparing.value) {
    setTimeout(() => handleCompare(), 50)
  }
}

// Live update diff when editing (debounced)
const debouncedCompare = debounce(() => {
  if (isComparing.value && canCompare.value) {
    handleCompare()
  } else if (isComparing.value && !canCompare.value) {
    // Clear diff if JSON becomes invalid
    clearDiffHighlighting()
  }
}, 300)

// Watch for changes when in comparing mode
watch([leftJson, rightJson], () => {
  if (isComparing.value) {
    debouncedCompare()
  }
})

// Watch for sort keys change - re-compare if currently comparing
watch(sortKeys, () => {
  if (isComparing.value && canCompare.value) {
    handleCompare()
  }
})

// Handle line click - show both lines at that line number
function handleLineClick(lineNumber: number) {
  selectedLineNumber.value = lineNumber
  
  // Get the line content from both editors
  const leftLines = leftJson.value.split('\n')
  const rightLines = rightJson.value.split('\n')
  
  selectedLeftLine.value = lineNumber <= leftLines.length ? leftLines[lineNumber - 1] : null
  selectedRightLine.value = lineNumber <= rightLines.length ? rightLines[lineNumber - 1] : null
}
</script>

<template>
  <div class="app">
    <header class="app-header">
      <h1 class="app-title">JSON Compare</h1>
      <button 
        class="theme-toggle" 
        @click="toggleTheme"
        :aria-label="theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'"
      >
        <Sun v-if="theme === 'light'" :size="18" />
        <Moon v-else :size="18" />
      </button>
    </header>
    <main class="app-main">
      <CompareToolbar
        v-model:sort-keys="sortKeys"
        :can-compare="canCompare"
        :is-comparing="isComparing"
        :diff-summary="diffResult?.summary ?? null"
        :current-diff-position="currentDiffPosition"
        :total-diffs="totalDiffs"
        @compare="handleCompare"
        @format="handleFormat"
        @clear="handleClearDiff"
        @prev-diff="prevDiff"
        @next-diff="nextDiff"
      />
      <div class="panels-container">
        <JsonInputPanel
          ref="leftPanelRef"
          label="Left JSON"
          v-model="leftJson"
          :additional-extensions="[diffExtension]"
          @editor-ready="handleLeftEditorReady"
          @line-click="handleLineClick"
        />
        <JsonInputPanel
          ref="rightPanelRef"
          label="Right JSON"
          v-model="rightJson"
          :additional-extensions="[diffExtension]"
          @editor-ready="handleRightEditorReady"
          @line-click="handleLineClick"
        />
      </div>
      <LineComparePanel
        :left-line="selectedLeftLine"
        :right-line="selectedRightLine"
        :line-number="selectedLineNumber"
      />
    </main>
  </div>
</template>

<style scoped>
.app {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.app-header {
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  padding: 0 var(--spacing-xl);
}

.app-title {
  font-size: var(--text-lg);
  font-weight: 600;
  color: var(--color-text);
}

.theme-toggle {
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  border-radius: var(--radius-sm);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-text);
  transition: background 150ms ease;
}

.theme-toggle:hover {
  background: var(--color-border);
}

.theme-toggle:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.app-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: var(--spacing-xl);
  background: var(--color-bg);
  overflow: hidden;
  gap: var(--spacing-lg);
}

.panels-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--spacing-lg);
  flex: 1;
  min-height: 0;
}

@media (max-width: 1024px) {
  .app-main {
    padding: var(--spacing-lg);
  }
}
</style>
