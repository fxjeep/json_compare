export interface DiffSummary {
  additions: number;
  deletions: number;
  changes: number;
  total: number;
}

export interface DiffResult {
  delta: unknown;
  summary: DiffSummary;
  leftFormatted: string;
  rightFormatted: string;
  hasChanges: boolean;
}
