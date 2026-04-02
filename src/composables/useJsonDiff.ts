import * as jsondiffpatch from 'jsondiffpatch';
import type { DiffResult, DiffSummary } from '@/types/diff';

const diffpatcher = jsondiffpatch.create({
  objectHash: (obj: object) => {
    // Use id or _id for array object matching
    const record = obj as Record<string, unknown>;
    return (record.id as string) || (record._id as string) || JSON.stringify(obj);
  },
  arrays: {
    detectMove: true,
  },
});

function sortObjectKeys(obj: unknown): unknown {
  if (obj === null || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(sortObjectKeys);
  
  const sorted: Record<string, unknown> = {};
  Object.keys(obj as Record<string, unknown>)
    .sort()
    .forEach(key => {
      sorted[key] = sortObjectKeys((obj as Record<string, unknown>)[key]);
    });
  return sorted;
}

function countDiffChanges(delta: unknown, summary: DiffSummary): void {
  if (!delta || typeof delta !== 'object') return;
  
  const d = delta as Record<string, unknown>;
  for (const key of Object.keys(d)) {
    if (key === '_t') continue; // Skip array type marker
    
    const value = d[key] as unknown[];
    if (Array.isArray(value)) {
      if (value.length === 1) {
        // Addition: [newValue]
        summary.additions++;
      } else if (value.length === 2) {
        // Change: [oldValue, newValue]
        summary.changes++;
      } else if (value.length === 3 && value[2] === 0) {
        // Deletion: [oldValue, 0, 0]
        summary.deletions++;
      } else if (value.length === 3 && value[1] === 0 && value[2] === 2) {
        // Text diff: [diffString, 0, 2] - count as change
        summary.changes++;
      }
    } else if (typeof value === 'object') {
      // Nested object - recurse
      countDiffChanges(value, summary);
    }
  }
}

export function useJsonDiff() {
  function formatJson(json: string, indent: number = 2): string | null {
    try {
      const parsed = JSON.parse(json);
      return JSON.stringify(parsed, null, indent);
    } catch {
      return null;
    }
  }

  function compare(left: string, right: string, sortKeys: boolean = false): DiffResult | null {
    try {
      let leftParsed = JSON.parse(left);
      let rightParsed = JSON.parse(right);

      if (sortKeys) {
        leftParsed = sortObjectKeys(leftParsed);
        rightParsed = sortObjectKeys(rightParsed);
      }

      const delta = diffpatcher.diff(leftParsed, rightParsed);
      
      const summary: DiffSummary = {
        additions: 0,
        deletions: 0,
        changes: 0,
        total: 0,
      };
      
      if (delta) {
        countDiffChanges(delta, summary);
        summary.total = summary.additions + summary.deletions + summary.changes;
      }

      return {
        delta,
        summary,
        leftFormatted: JSON.stringify(leftParsed, null, 2),
        rightFormatted: JSON.stringify(rightParsed, null, 2),
        hasChanges: delta !== undefined,
      };
    } catch {
      return null;
    }
  }

  return {
    compare,
    formatJson,
  };
}
