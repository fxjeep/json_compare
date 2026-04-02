<script setup lang="ts">
import { GitCompare, Wand2, X, Plus, Minus, RefreshCw, ChevronUp, ChevronDown } from 'lucide-vue-next'
import type { DiffSummary } from '@/types/diff'

defineProps<{
  sortKeys: boolean
  canCompare: boolean
  isComparing: boolean
  diffSummary: DiffSummary | null
  currentDiffPosition: number
  totalDiffs: number
}>()

defineEmits<{
  compare: []
  format: []
  clear: []
  prevDiff: []
  nextDiff: []
  'update:sortKeys': [value: boolean]
}>()
</script>

<template>
  <div class="compare-toolbar">
    <div class="toolbar-left">
      <label class="sort-keys-toggle">
        <input
          type="checkbox"
          :checked="sortKeys"
          @change="$emit('update:sortKeys', ($event.target as HTMLInputElement).checked)"
        />
        <span>Sort keys</span>
      </label>
      
      <!-- Diff summary stats (shown when comparing) -->
      <div v-if="isComparing && diffSummary" class="diff-summary">
        <span class="summary-stat additions" v-if="diffSummary.additions > 0">
          <Plus :size="12" />
          {{ diffSummary.additions }}
        </span>
        <span class="summary-stat deletions" v-if="diffSummary.deletions > 0">
          <Minus :size="12" />
          {{ diffSummary.deletions }}
        </span>
        <span class="summary-stat changes" v-if="diffSummary.changes > 0">
          <RefreshCw :size="12" />
          {{ diffSummary.changes }}
        </span>
        <span v-if="diffSummary.total === 0" class="summary-stat no-changes">
          No differences
        </span>
      </div>
      
      <!-- Navigation controls (shown when comparing with differences) -->
      <div v-if="isComparing && totalDiffs > 0" class="diff-navigation">
        <button
          class="nav-btn"
          @click="$emit('prevDiff')"
          title="Previous difference (F7)"
        >
          <ChevronUp :size="16" />
        </button>
        <span class="nav-position">
          {{ currentDiffPosition || '-' }} / {{ totalDiffs }}
        </span>
        <button
          class="nav-btn"
          @click="$emit('nextDiff')"
          title="Next difference (F8)"
        >
          <ChevronDown :size="16" />
        </button>
      </div>
    </div>
    
    <div class="toolbar-center">
      <button
        v-if="!isComparing"
        class="btn btn-primary"
        :disabled="!canCompare"
        @click="$emit('compare')"
      >
        <GitCompare :size="16" />
        <span>Compare</span>
      </button>
      
      <button
        v-else
        class="btn btn-danger"
        @click="$emit('clear')"
      >
        <X :size="16" />
        <span>Clear Diff</span>
      </button>
    </div>
    
    <div class="toolbar-right">
      <button
        class="btn btn-secondary"
        @click="$emit('format')"
        title="Format JSON in both panels"
      >
        <Wand2 :size="16" />
        <span>Format</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.compare-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-sm) var(--spacing-md);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  margin-bottom: var(--spacing-lg);
}

.toolbar-left,
.toolbar-center,
.toolbar-right {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.toolbar-left {
  flex: 1;
}

.toolbar-right {
  flex: 1;
  justify-content: flex-end;
}

.sort-keys-toggle {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  font-size: var(--text-sm);
  color: var(--color-text);
  cursor: pointer;
}

.sort-keys-toggle input[type="checkbox"] {
  width: 16px;
  height: 16px;
  cursor: pointer;
  accent-color: var(--color-accent);
}

/* Diff summary stats */
.diff-summary {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  margin-left: var(--spacing-md);
  padding-left: var(--spacing-md);
  border-left: 1px solid var(--color-border);
}

.summary-stat {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-size: var(--text-xs);
  font-weight: 600;
  padding: 2px 6px;
  border-radius: var(--radius-sm);
}

.summary-stat.additions {
  color: var(--color-success);
  background: color-mix(in srgb, var(--color-success) 15%, transparent);
}

.summary-stat.deletions {
  color: var(--color-error);
  background: color-mix(in srgb, var(--color-error) 15%, transparent);
}

.summary-stat.changes {
  color: var(--color-warning);
  background: var(--color-warning-bg);
}

.summary-stat.no-changes {
  color: var(--color-text-muted);
}

/* Diff navigation controls */
.diff-navigation {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-left: var(--spacing-md);
  padding-left: var(--spacing-md);
  border-left: 1px solid var(--color-border);
}

.nav-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 1px solid var(--color-border);
  background: transparent;
  border-radius: var(--radius-sm);
  color: var(--color-text);
  cursor: pointer;
  transition: background 150ms ease;
}

.nav-btn:hover {
  background: var(--color-border);
}

.nav-btn:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.nav-position {
  font-size: var(--text-xs);
  font-weight: 500;
  color: var(--color-text-muted);
  min-width: 50px;
  text-align: center;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: var(--spacing-xs);
  height: 36px;
  padding: 0 var(--spacing-md);
  border: none;
  border-radius: var(--radius-sm);
  font-size: var(--text-sm);
  font-weight: 500;
  cursor: pointer;
  transition: background 150ms ease, opacity 150ms ease;
}

.btn:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-primary {
  background: var(--color-accent);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: var(--color-accent-hover);
}

.btn-secondary {
  background: transparent;
  color: var(--color-text);
  border: 1px solid var(--color-border);
}

.btn-secondary:hover:not(:disabled) {
  background: var(--color-border);
}

.btn-danger {
  background: var(--color-error);
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background: color-mix(in srgb, var(--color-error) 80%, black);
}
</style>
