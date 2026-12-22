import type { StFileUploadStatus, StFileValidationErrors } from './st-file-upload.types';

export const stFileUploadStatus = (progress: number, error: boolean): StFileUploadStatus => {
  let status: StFileUploadStatus = 'progress';
  if (error) {
    status = 'warning';
  } else if (progress === 0) {
    status = 'idle';
  } else if (progress === 100) {
    status = 'success';
  }
  return status;
};

export const stSplitFileName = (fileName: string): { base: string; extension: string } => {
  const lastDot = fileName.lastIndexOf('.');
  return lastDot <= 0
    ? { base: fileName, extension: '' }
    : {
      base: fileName.slice(0, lastDot),
      extension: fileName.slice(lastDot),
    };
};

export const stFormatFileSize = (
  size: number,
  units: { byte: string; kb: string; mb: string }
): string => {
  let formatted: string;
  if (size < 1024) {
    formatted = `${size} ${units.byte}`;
  } else if (size < 1048576) {
    formatted = `${(size / 1024).toFixed(1)} ${units.kb}`;
  } else {
    formatted = `${(size / 1048576).toFixed(1)} ${units.mb}`;
  }
  return formatted;
};

export const stValidateFile = (
  file: File,
  accept: string,
  maxFileSize: number
): StFileValidationErrors | null => {
  const errors: StFileValidationErrors = {};

  if (accept && !stIsFileTypeAllowed(file, accept)) {
    errors.accept = { expect: accept, current: file.type };
  }

  if (file.size > maxFileSize) {
    errors.size = { max: maxFileSize, current: file.size };
  }

  return Object.keys(errors).length > 0 ? errors : null;
};

const stIsFileTypeAllowed = (file: File, accept: string): boolean => {
  const acceptableTypes = accept
    .split(',')
    .map((type) => type.trim())
    .filter((type) => type.length > 0);
  return acceptableTypes.some((type) =>
    type.includes('*')
      ? file.type.split('/')[0] === type.split('/')[0]
      : file.type === type
        || stFileExtension(file.name).toLowerCase() === type.toLowerCase()
  );
};

const stFileExtension = (fileName: string): string => {
  const dot = fileName.lastIndexOf('.');
  return dot >= 0 ? fileName.slice(dot) : '';
};

export const stIsImageFile = (file: File): boolean => file.type.startsWith('image/');
