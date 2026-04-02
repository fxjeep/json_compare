import { ref, computed, watch, onUnmounted, type Ref } from 'vue'
import { EditorView } from '@codemirror/view'
import { getDiffLines } from './useDiffDecorations'

// EditorView-like interface for vue-codemirror compatibility
interface EditorViewLike {
  state: { doc: { lines: number; line: (n: number) => { from: number } } }
  lineBlockAt: (pos: number) => { top: number; height: number }
  dom: HTMLElement
  scrollDOM: HTMLElement
}

export interface DiffNavigationOptions {
  /** Left editor view */
  leftView: Ref<EditorViewLike | null>
  /** Right editor view */
  rightView: Ref<EditorViewLike | null>
  /** Whether diff mode is active */
  isActive: Ref<boolean>
}

/**
 * Composable for navigating between diff changes using keyboard shortcuts.
 * - F7: Previous difference
 * - F8: Next difference
 * 
 * Also supports clicking on gutter markers to navigate.
 */
export function useDiffNavigation(options: DiffNavigationOptions) {
  const { leftView, rightView, isActive } = options
  
  // Current diff index (which change we're at)
  const currentIndex = ref(-1)
  
  // All diff line numbers (sorted, deduplicated across both editors)
  const allDiffLines = computed<number[]>(() => {
    if (!isActive.value) return []
    
    const lines = new Set<number>()
    
    if (leftView.value) {
      // Cast to EditorView for getDiffLines compatibility
      for (const line of getDiffLines(leftView.value as unknown as EditorView)) {
        lines.add(line.lineNumber)
      }
    }
    
    if (rightView.value) {
      // Cast to EditorView for getDiffLines compatibility
      for (const line of getDiffLines(rightView.value as unknown as EditorView)) {
        lines.add(line.lineNumber)
      }
    }
    
    return Array.from(lines).sort((a, b) => a - b)
  })
  
  // Total number of differences
  const totalDiffs = computed(() => allDiffLines.value.length)
  
  // Current position (1-indexed for display)
  const currentPosition = computed(() => {
    if (currentIndex.value < 0 || totalDiffs.value === 0) return 0
    return currentIndex.value + 1
  })
  
  /**
   * Scroll to a specific line number in both editors
   */
  function scrollToLine(lineNumber: number) {
    const scrollEditor = (view: EditorViewLike | null) => {
      if (!view) return
      
      const doc = view.state.doc
      if (lineNumber < 1 || lineNumber > doc.lines) return
      
      const line = doc.line(lineNumber)
      
      // Center the line in the viewport
      const lineBlock = view.lineBlockAt(line.from)
      const viewportHeight = view.dom.clientHeight
      const targetScroll = lineBlock.top - viewportHeight / 2 + lineBlock.height / 2
      
      view.scrollDOM.scrollTo({
        top: Math.max(0, targetScroll),
        behavior: 'smooth'
      })
    }
    
    scrollEditor(leftView.value)
    scrollEditor(rightView.value)
  }
  
  /**
   * Navigate to the next difference
   */
  function nextDiff() {
    if (totalDiffs.value === 0) return
    
    const newIndex = currentIndex.value < totalDiffs.value - 1 
      ? currentIndex.value + 1 
      : 0 // Wrap around
    
    currentIndex.value = newIndex
    scrollToLine(allDiffLines.value[newIndex])
  }
  
  /**
   * Navigate to the previous difference
   */
  function prevDiff() {
    if (totalDiffs.value === 0) return
    
    const newIndex = currentIndex.value > 0 
      ? currentIndex.value - 1 
      : totalDiffs.value - 1 // Wrap around
    
    currentIndex.value = newIndex
    scrollToLine(allDiffLines.value[newIndex])
  }
  
  /**
   * Navigate to a specific diff by index
   */
  function goToDiff(index: number) {
    if (index < 0 || index >= totalDiffs.value) return
    
    currentIndex.value = index
    scrollToLine(allDiffLines.value[index])
  }
  
  /**
   * Reset navigation state
   */
  function reset() {
    currentIndex.value = -1
  }
  
  // Keyboard event handler
  function handleKeyDown(event: KeyboardEvent) {
    if (!isActive.value) return
    
    // F7 - Previous difference
    if (event.key === 'F7') {
      event.preventDefault()
      prevDiff()
    }
    
    // F8 - Next difference
    if (event.key === 'F8') {
      event.preventDefault()
      nextDiff()
    }
  }
  
  // Setup keyboard listeners
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', handleKeyDown)
    
    onUnmounted(() => {
      window.removeEventListener('keydown', handleKeyDown)
    })
  }
  
  // Reset index when diff becomes inactive
  watch(isActive, (active) => {
    if (!active) {
      reset()
    }
  })
  
  // Reset index when diff lines change (new comparison)
  watch(allDiffLines, () => {
    currentIndex.value = -1
  })
  
  return {
    // State
    currentIndex,
    currentPosition,
    totalDiffs,
    
    // Actions
    nextDiff,
    prevDiff,
    goToDiff,
    reset
  }
}
