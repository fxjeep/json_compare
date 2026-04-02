<script setup lang="ts">
defineProps<{
  leftLine: string | null
  rightLine: string | null
  lineNumber: number | null
}>()
</script>

<template>
  <div class="line-compare-panel" v-if="lineNumber !== null">
    <div class="panel-header">
      <span class="panel-title">Line {{ lineNumber }} Comparison</span>
    </div>
    <div class="compare-rows">
      <div class="compare-row left">
        <span class="row-label">Left:</span>
        <code class="row-content">{{ leftLine ?? '(no content)' }}</code>
      </div>
      <div class="compare-row right">
        <span class="row-label">Right:</span>
        <code class="row-content">{{ rightLine ?? '(no content)' }}</code>
      </div>
    </div>
  </div>
  <div class="line-compare-panel empty" v-else>
    <span class="empty-hint">Click a line in either editor to compare</span>
  </div>
</template>

<style scoped>
.line-compare-panel {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.line-compare-panel.empty {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-md);
}

.empty-hint {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.panel-header {
  padding: var(--spacing-sm) var(--spacing-md);
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
}

.panel-title {
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--color-text);
}

.compare-rows {
  display: flex;
  flex-direction: column;
}

.compare-row {
  display: flex;
  align-items: flex-start;
  padding: var(--spacing-sm) var(--spacing-md);
  gap: var(--spacing-md);
  min-height: 40px;
}

.compare-row.left {
  background: rgba(239, 68, 68, 0.1);
  border-bottom: 1px solid var(--color-border);
}

.compare-row.right {
  background: rgba(34, 197, 94, 0.1);
}

.row-label {
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--color-text-muted);
  min-width: 50px;
  padding-top: 2px;
}

.compare-row.left .row-label {
  color: var(--color-error);
}

.compare-row.right .row-label {
  color: var(--color-success);
}

.row-content {
  flex: 1;
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  color: var(--color-text);
  white-space: pre-wrap;
  word-break: break-all;
}
</style>
