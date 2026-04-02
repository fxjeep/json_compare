import { ref, watch, onUnmounted, type Ref } from 'vue'

// EditorView-like interface for vue-codemirror compatibility
interface EditorViewLike {
  scrollDOM: HTMLElement
}

/**
 * Composable for synchronized scrolling between two CodeMirror editors.
 * When one editor scrolls, the other follows.
 */
export function useSyncedScroll(
  leftView: Ref<EditorViewLike | null>,
  rightView: Ref<EditorViewLike | null>,
  enabled: Ref<boolean> = ref(true)
) {
  let syncing = false
  let leftCleanup: (() => void) | null = null
  let rightCleanup: (() => void) | null = null

  function syncScroll(source: EditorViewLike, target: EditorViewLike) {
    if (syncing || !enabled.value) return
    
    syncing = true
    requestAnimationFrame(() => {
      if (target.scrollDOM) {
        target.scrollDOM.scrollTop = source.scrollDOM.scrollTop
        target.scrollDOM.scrollLeft = source.scrollDOM.scrollLeft
      }
      syncing = false
    })
  }

  function setupListeners() {
    // Clean up existing listeners
    cleanup()

    const left = leftView.value
    const right = rightView.value

    if (!left || !right) return

    const handleLeftScroll = () => syncScroll(left, right)
    const handleRightScroll = () => syncScroll(right, left)

    left.scrollDOM.addEventListener('scroll', handleLeftScroll, { passive: true })
    right.scrollDOM.addEventListener('scroll', handleRightScroll, { passive: true })

    leftCleanup = () => left.scrollDOM.removeEventListener('scroll', handleLeftScroll)
    rightCleanup = () => right.scrollDOM.removeEventListener('scroll', handleRightScroll)
  }

  function cleanup() {
    leftCleanup?.()
    rightCleanup?.()
    leftCleanup = null
    rightCleanup = null
  }

  // Watch for view changes and re-setup listeners
  watch([leftView, rightView], () => {
    setupListeners()
  }, { immediate: true })

  // Cleanup on unmount
  onUnmounted(() => {
    cleanup()
  })

  return {
    setupListeners,
    cleanup
  }
}
