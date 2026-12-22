import { describe, expect, it } from 'vitest';

import {
  stFileUploadStatus,
  stFormatFileSize,
  stSplitFileName,
  stValidateFile,
} from './st-file-upload.util';

describe('st-file-upload.util', () => {
  it('splits file name and extension', () => {
    expect(stSplitFileName('report.csv')).toEqual({ base: 'report', extension: '.csv' });
    expect(stSplitFileName('archive.tar.gz')).toEqual({ base: 'archive.tar', extension: '.gz' });
  });

  it('formats file size', () => {
    const units = { byte: 'B', kb: 'KB', mb: 'MB' };
    expect(stFormatFileSize(512, units)).toBe('512 B');
    expect(stFormatFileSize(2048, units)).toBe('2.0 KB');
  });

  it('derives upload status from progress', () => {
    expect(stFileUploadStatus(0, false)).toBe('idle');
    expect(stFileUploadStatus(50, false)).toBe('progress');
    expect(stFileUploadStatus(100, false)).toBe('success');
    expect(stFileUploadStatus(100, true)).toBe('warning');
  });

  it('validates accept and size', () => {
    const file = new File(['a'], 'report.csv', { type: 'text/csv' });
    expect(stValidateFile(file, '.csv', 10)).toBeNull();
    expect(stValidateFile(file, '.pdf', 10)?.accept).toBeDefined();
    expect(stValidateFile(file, '.csv', 0)?.size).toBeDefined();
  });
});
