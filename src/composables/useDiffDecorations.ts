import { Decoration, DecorationSet, EditorView, ViewPlugin, ViewUpdate, gutter, GutterMarker } from '@codemirror/view'
import { RangeSetBuilder, Extension, StateField, StateEffect } from '@codemirror/state'

// Types for diff line information
export type DiffLineType = 'added' | 'removed' | 'changed'

export interface DiffLineInfo {
  lineNumber: number
  type: DiffLineType
}

// State effect to update diff lines
export const setDiffLines = StateEffect.define<DiffLineInfo[]>()

// State field to store current diff lines
const diffLinesField = StateField.define<DiffLineInfo[]>({
  create() {
    console.log('[diffLinesField] Created with empty array')
    return []
  },
  update(value, tr) {
    for (const effect of tr.effects) {
      if (effect.is(setDiffLines)) {
        console.log('[diffLinesField] Updated with', effect.value.length, 'lines')
        return effect.value
      }
    }
    return value
  }
})

// Line decorations for diff highlighting
const addedLineDeco = Decoration.line({ class: 'cm-diff-added' })
const removedLineDeco = Decoration.line({ class: 'cm-diff-removed' })
const changedLineDeco = Decoration.line({ class: 'cm-diff-changed' })

// Gutter marker classes
class DiffGutterMarker extends GutterMarker {
  constructor(private type: DiffLineType) {
    super()
  }

  toDOM() {
    const marker = document.createElement('div')
    marker.className = `cm-diff-gutter-marker cm-diff-gutter-${this.type}`
    marker.textContent = this.type === 'added' ? '+' : this.type === 'removed' ? '-' : '~'
    return marker
  }
}

const addedGutterMarker = new DiffGutterMarker('added')
const removedGutterMarker = new DiffGutterMarker('removed')
const changedGutterMarker = new DiffGutterMarker('changed')

// View plugin that creates decorations based on diff state
const diffDecorationPlugin = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet

    constructor(view: EditorView) {
      this.decorations = this.buildDecorations(view)
    }

    update(update: ViewUpdate) {
      // Rebuild when document changes or diff lines change
      if (update.docChanged || update.transactions.some(tr => tr.effects.some(e => e.is(setDiffLines)))) {
        this.decorations = this.buildDecorations(update.view)
      }
    }

    buildDecorations(view: EditorView): DecorationSet {
      const builder = new RangeSetBuilder<Decoration>()
      const diffLines = view.state.field(diffLinesField)
      const doc = view.state.doc

      console.log('[DiffPlugin] Building decorations, diffLines:', diffLines)

      // Sort by line number for RangeSetBuilder
      const sortedLines = [...diffLines].sort((a, b) => a.lineNumber - b.lineNumber)

      for (const { lineNumber, type } of sortedLines) {
        if (lineNumber >= 1 && lineNumber <= doc.lines) {
          const line = doc.line(lineNumber)
          const deco = type === 'added' ? addedLineDeco : type === 'removed' ? removedLineDeco : changedLineDeco
          builder.add(line.from, line.from, deco)
          console.log('[DiffPlugin] Added decoration at line', lineNumber, 'type:', type)
        }
      }

      return builder.finish()
    }
  },
  {
    decorations: v => v.decorations
  }
)

// Diff gutter extension
const diffGutter = gutter({
  class: 'cm-diff-gutter',
  lineMarker(view, line) {
    const diffLines = view.state.field(diffLinesField)
    const lineNumber = view.state.doc.lineAt(line.from).number
    const diffLine = diffLines.find(d => d.lineNumber === lineNumber)

    if (diffLine) {
      switch (diffLine.type) {
        case 'added':
          return addedGutterMarker
        case 'removed':
          return removedGutterMarker
        case 'changed':
          return changedGutterMarker
      }
    }
    return null
  },
  lineMarkerChange(update) {
    return update.transactions.some(tr => tr.effects.some(e => e.is(setDiffLines)))
  }
})

// Theme for diff styles
const diffTheme = EditorView.baseTheme({
  // Line background colors
  '.cm-diff-added': { backgroundColor: 'rgba(34, 197, 94, 0.2) !important' },
  '.cm-diff-removed': { backgroundColor: 'rgba(239, 68, 68, 0.2) !important' },
  '.cm-diff-changed': { backgroundColor: 'rgba(234, 179, 8, 0.2) !important' },
  
  // Dark mode variants
  '&dark .cm-diff-added': { backgroundColor: 'rgba(34, 197, 94, 0.25) !important' },
  '&dark .cm-diff-removed': { backgroundColor: 'rgba(239, 68, 68, 0.25) !important' },
  '&dark .cm-diff-changed': { backgroundColor: 'rgba(234, 179, 8, 0.25) !important' },

  // Gutter styling
  '.cm-diff-gutter': {
    width: '20px',
    backgroundColor: 'transparent'
  },
  '.cm-diff-gutter-marker': {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '20px',
    height: '100%',
    fontFamily: 'monospace',
    fontSize: '12px',
    fontWeight: 'bold'
  },
  '&light .cm-diff-gutter-added': { color: '#16a34a' },
  '&dark .cm-diff-gutter-added': { color: '#22c55e' },
  '&light .cm-diff-gutter-removed': { color: '#dc2626' },
  '&dark .cm-diff-gutter-removed': { color: '#ef4444' },
  '&light .cm-diff-gutter-changed': { color: '#ca8a04' },
  '&dark .cm-diff-gutter-changed': { color: '#eab308' }
})

/**
 * Creates the diff decoration extension bundle.
 * Add this to your CodeMirror extensions array.
 */
export function createDiffExtension(): Extension {
  console.log('[createDiffExtension] Creating diff extension bundle')
  return [diffLinesField, diffDecorationPlugin, diffGutter, diffTheme]
}

/**
 * Converts jsondiffpatch delta to line information for a given side.
 * Only marks lines where actual values changed, not parent object keys.
 * 
 * @param delta - The diff delta from jsondiffpatch
 * @param formattedJson - The formatted JSON string for this side
 * @param side - Which side of the diff ('left' or 'right')
 * @returns Array of line information for diff highlighting
 */
export function deltaToLineInfo(
  delta: unknown,
  formattedJson: string,
  side: 'left' | 'right'
): DiffLineInfo[] {
  if (!delta) return []

  const lines = formattedJson.split('\n')
  const diffLines: DiffLineInfo[] = []
  const seenLines = new Set<number>()

  // Walk the delta and map paths to line numbers
  // Only process LEAF changes (arrays in jsondiffpatch delta format)
  function walkDelta(d: unknown, path: string[] = []) {
    if (!d || typeof d !== 'object') return

    const obj = d as Record<string, unknown>

    for (const key of Object.keys(obj)) {
      if (key === '_t') continue // Skip array type marker

      const value = obj[key]
      const currentPath = [...path, key]

      if (Array.isArray(value)) {
        // This is a LEAF change - an actual value difference
        // jsondiffpatch delta formats:
        // [newValue] - addition
        // [oldValue, newValue] - modification  
        // [oldValue, 0, 0] - deletion
        // [textDiff, 0, 2] - text diff
        
        if (value.length === 1) {
          // Addition - only show on right side (key doesn't exist in left)
          if (side === 'right') {
            const lineNumbers = findLinesForKey(lines, currentPath)
            for (const lineNumber of lineNumbers) {
              if (!seenLines.has(lineNumber)) {
                diffLines.push({ lineNumber, type: 'added' })
                seenLines.add(lineNumber)
              }
            }
          }
        } else if (value.length === 2) {
          // Modification - show on both sides
          const lineNumbers = findLinesForKey(lines, currentPath)
          for (const lineNumber of lineNumbers) {
            if (!seenLines.has(lineNumber)) {
              diffLines.push({ lineNumber, type: 'changed' })
              seenLines.add(lineNumber)
            }
          }
        } else if (value.length === 3) {
          if (value[2] === 0) {
            // Deletion - only show on left side (key doesn't exist in right)
            if (side === 'left') {
              const lineNumbers = findLinesForKey(lines, currentPath)
              for (const lineNumber of lineNumbers) {
                if (!seenLines.has(lineNumber)) {
                  diffLines.push({ lineNumber, type: 'removed' })
                  seenLines.add(lineNumber)
                }
              }
            }
          } else if (value[2] === 2) {
            // Text diff - treat as modification
            const lineNumbers = findLinesForKey(lines, currentPath)
            for (const lineNumber of lineNumbers) {
              if (!seenLines.has(lineNumber)) {
                diffLines.push({ lineNumber, type: 'changed' })
                seenLines.add(lineNumber)
              }
            }
          }
        }
      } else if (typeof value === 'object' && value !== null) {
        // This is a NESTED object containing changes - recurse deeper
        // Do NOT mark this line, only mark the leaf values inside
        walkDelta(value, currentPath)
      }
    }
  }

  walkDelta(delta)
  return diffLines
}

/**
 * Find line numbers in formatted JSON for a given key path.
 * Properly tracks the full path through nested objects to find the correct line.
 */
function findLinesForKey(lines: string[], path: string[]): number[] {
  if (path.length === 0) return [1]

  const matchingLines: number[] = []
  
  // Track our position in the path as we scan through lines
  let pathIndex = 0
  const expectedDepths: number[] = [] // Stack of depths where we found each path element
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const indent = line.match(/^(\s*)/)?.[1]?.length ?? 0
    const depth = Math.floor(indent / 2) // Assuming 2-space indentation
    
    // If we've gone back up in depth, we need to backtrack in our path
    while (expectedDepths.length > 0 && depth <= expectedDepths[expectedDepths.length - 1]) {
      expectedDepths.pop()
      pathIndex = Math.max(0, pathIndex - 1)
    }
    
    if (pathIndex >= path.length) {
      // We've already found all path elements, shouldn't happen
      break
    }
    
    const targetKey = path[pathIndex]
    const cleanKey = targetKey.startsWith('_') ? targetKey.slice(1) : targetKey
    const isArrayIndex = /^\d+$/.test(cleanKey)
    
    if (isArrayIndex) {
      // For array indices, count elements at this depth
      // This is simplified - we look for the start of array elements
      const trimmed = line.trim()
      if (trimmed === '{' || trimmed === '[' || trimmed.match(/^"/) || trimmed.match(/^\d/) || trimmed === 'null' || trimmed === 'true' || trimmed === 'false') {
        // This could be an array element - but tracking array indices properly is complex
        // For now, skip array index handling and just try to find by key
      }
    } else {
      // Check if this line contains our target key
      const keyPattern = new RegExp(`^\\s*"${escapeRegex(cleanKey)}"\\s*:`)
      if (keyPattern.test(line)) {
        // Found this key at the current position
        expectedDepths.push(depth)
        pathIndex++
        
        // If we've found all elements in the path, this is our line
        if (pathIndex === path.length) {
          matchingLines.push(i + 1)
          break
        }
      }
    }
  }

  return matchingLines
}

function escapeRegex(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Updates the diff lines in a CodeMirror editor view.
 */
export function updateDiffLines(view: EditorView, diffLines: DiffLineInfo[]) {
  console.log('[updateDiffLines] Dispatching effect with', diffLines.length, 'lines:', diffLines)
  console.log('[updateDiffLines] View state exists:', !!view.state)
  
  // Check if the field exists in this view's state
  const hasField = view.state.field(diffLinesField, false) !== undefined
  console.log('[updateDiffLines] View has diffLinesField:', hasField)
  
  // Debug: list all extensions in the state
  // @ts-expect-error - accessing internal for debugging
  const stateConfig = view.state.config
  console.log('[updateDiffLines] State has', stateConfig?.extensions?.length ?? 'unknown', 'extensions configured')
  
  if (!hasField) {
    console.error('[updateDiffLines] CRITICAL: diffLinesField not found in editor state!')
    console.error('[updateDiffLines] This means the diff extension was not properly added to the editor.')
    console.error('[updateDiffLines] Check that additionalExtensions prop is being passed to JsonEditor.')
    return
  }
  
  try {
    view.dispatch({
      effects: setDiffLines.of(diffLines)
    })
    console.log('[updateDiffLines] Dispatch successful')
  } catch (e) {
    console.error('[updateDiffLines] Dispatch failed:', e)
  }
}

/**
 * Clears all diff highlighting from an editor view.
 */
export function clearDiffLines(view: EditorView) {
  view.dispatch({
    effects: setDiffLines.of([])
  })
}

/**
 * Gets all diff lines currently marked in the editor.
 */
export function getDiffLines(view: EditorView): DiffLineInfo[] {
  return view.state.field(diffLinesField)
}

/**
 * Composable for managing diff decorations in CodeMirror editors.
 */
export function useDiffDecorations() {
  return {
    createDiffExtension,
    deltaToLineInfo,
    updateDiffLines,
    clearDiffLines,
    getDiffLines
  }
}
