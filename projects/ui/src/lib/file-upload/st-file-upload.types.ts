export interface StFileValidationErrors {
  accept?: { expect: string; current: string };
  size?: { max: number; current: number };
}

export interface StFileUploadProgress {
  progress?: number;
  error?: boolean;
}

/** Per-file upload state keyed by file name (same as Prizm). */
export type StFilesProgress = Record<string, StFileUploadProgress>;

export interface StFileUploadItem {
  file: File;
  progress: number;
  error: boolean;
  previewUrl: string;
}

export type StFileUploadStatus = 'idle' | 'progress' | 'warning' | 'success';
