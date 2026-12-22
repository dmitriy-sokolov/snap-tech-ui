import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import type { FieldTree } from '@angular/forms/signals';
import { StI18n } from '@snap-tech/i18n';

import { StButton } from '../button/st-button.directive';
import { createFieldState } from '../field-shell/st-field-state.util';
import { ST_KIT_I18N_KEYS } from '../i18n/kit-i18n.keys';
import { StKitIcon } from '../icon/st-kit-icon.component';
import { StProgressBar } from '../progress/st-progress-bar.directive';
import type {
  StFilesProgress,
  StFileUploadItem,
  StFileUploadStatus,
  StFileValidationErrors,
} from './st-file-upload.types';
import {
  stFileUploadStatus,
  stFormatFileSize,
  stIsImageFile,
  stSplitFileName,
  stValidateFile,
} from './st-file-upload.util';

const ST_FILE_UPLOAD_STATUS_KEYS: Record<StFileUploadStatus, string> = {
  idle: ST_KIT_I18N_KEYS.fileUpload.statusIdle,
  progress: ST_KIT_I18N_KEYS.fileUpload.statusProgress,
  warning: ST_KIT_I18N_KEYS.fileUpload.statusWarning,
  success: ST_KIT_I18N_KEYS.fileUpload.statusSuccess,
};

@Component({
  selector: 'st-file-upload',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StButton, StKitIcon, StProgressBar],
  host: { class: 'st-file-upload block' },
  templateUrl: './st-file-upload.component.html',
})
export class StFileUpload {
  private readonly i18n = inject(StI18n);
  private readonly destroyRef = inject(DestroyRef);

  public readonly label = input<string>();
  public readonly field = input.required<FieldTree<File | null>>();
  public readonly accept = input('');
  public readonly multiple = input(false);
  public readonly maxFileSize = input(Number.MAX_SAFE_INTEGER);
  public readonly maxFilesCount = input(Number.MAX_SAFE_INTEGER);
  public readonly disabled = input(false);
  public readonly showRetry = input(true);
  /** External upload progress keyed by file name (merged into the file list). */
  public readonly progress = input<StFilesProgress>({});

  public readonly filesChange = output<readonly File[]>();
  public readonly fileRemoved = output<string>();
  public readonly fileAdded = output<string>();
  public readonly retry = output<File>();
  public readonly validationErrors = output<Record<string, StFileValidationErrors>>();

  private readonly fieldState = createFieldState(this.field);
  private readonly filesMap = signal(new Map<string, StFileUploadItem>());
  protected readonly dragActive = signal(false);

  private readonly sizeUnits = computed(() => ({
    byte: this.i18n.instant(ST_KIT_I18N_KEYS.fileUpload.sizeByte),
    kb: this.i18n.instant(ST_KIT_I18N_KEYS.fileUpload.sizeKb),
    mb: this.i18n.instant(ST_KIT_I18N_KEYS.fileUpload.sizeMb),
  }));

  protected readonly dropzoneTitle = this.i18n.translateSignal(
    ST_KIT_I18N_KEYS.fileUpload.dropzoneTitle
  );
  protected readonly dropzoneDescription = this.i18n.translateSignal(
    ST_KIT_I18N_KEYS.fileUpload.dropzoneDescription
  );
  protected readonly selectLabel = this.i18n.translateSignal(ST_KIT_I18N_KEYS.fileUpload.select);
  protected readonly selectLimitHint = this.i18n.translateSignal(
    ST_KIT_I18N_KEYS.fileUpload.selectLimitHint
  );
  protected readonly removeLabel = this.i18n.translateSignal(ST_KIT_I18N_KEYS.fileUpload.remove);
  protected readonly retryLabel = this.i18n.translateSignal(ST_KIT_I18N_KEYS.fileUpload.retry);

  protected readonly controlDisabled = computed(
    () => this.disabled() || this.fieldState.state().disabled()
  );

  protected readonly maxCount = computed(() =>
    this.multiple() ? this.maxFilesCount() : 1
  );

  protected readonly canAddFiles = computed(
    () => this.filesMap().size < this.maxCount()
  );

  protected readonly fileItems = computed(() => {
    const progress = this.progress();
    const units = this.sizeUnits();
    return [...this.filesMap()].map(([key, item]) => {
      const merged = { ...item, ...progress[key] };
      const status = stFileUploadStatus(merged.progress, merged.error);
      return {
        key,
        value: merged,
        names: stSplitFileName(key),
        sizeLabel: stFormatFileSize(item.file.size, units),
        stageLabel: this.i18n.instant(ST_FILE_UPLOAD_STATUS_KEYS[status]),
        status,
      };
    });
  });

  constructor() {
    effect(() => {
      const file = this.fieldState.value();
      const map = this.filesMap();
      if (file === null) {
        if (map.size > 0) {
          this.clearFiles({ emit: false });
        }
      } else if (!map.has(file.name)) {
        this.setFiles([file], { emit: false });
      }
    });

    effect(() => {
      const external = this.progress();
      if (Object.keys(external).length > 0) {
        this.filesMap.update((current) => {
          let changed = false;
          const next = new Map(current);
          for (const [name, patch] of Object.entries(external)) {
            const existing = next.get(name);
            if (existing) {
              next.set(name, { ...existing, ...patch });
              changed = true;
            }
          }
          return changed ? next : current;
        });
      }
    });

    this.destroyRef.onDestroy(() => {
      for (const item of this.filesMap().values()) {
        if (item.previewUrl) {
          URL.revokeObjectURL(item.previewUrl);
        }
      }
    });
  }

  protected openFileDialog(inputEl: HTMLInputElement): void {
    inputEl.click();
  }

  protected onFileInputChange(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    if (inputEl.files?.length) {
      this.selectFiles([...inputEl.files]);
      inputEl.value = '';
    }
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (!this.controlDisabled()) {
      this.dragActive.set(true);
      if (event.dataTransfer) {
        event.dataTransfer.dropEffect = 'copy';
      }
    }
  }

  protected onDragLeave(): void {
    this.dragActive.set(false);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragActive.set(false);
    if (!this.controlDisabled() && event.dataTransfer?.files.length) {
      this.selectFiles([...event.dataTransfer.files]);
    }
  }

  protected removeFile(name: string): void {
    const item = this.filesMap().get(name);
    if (item?.previewUrl) {
      URL.revokeObjectURL(item.previewUrl);
    }
    this.filesMap.update((map) => {
      const next = new Map(map);
      next.delete(name);
      return next;
    });
    this.fileRemoved.emit(name);
    this.syncFieldAndEmit();
  }

  protected selectFiles(files: File[]): void {
    const valid: File[] = [];
    const errors: Record<string, StFileValidationErrors> = {};

    for (const file of files) {
      const error = stValidateFile(file, this.accept(), this.maxFileSize());
      if (error) {
        errors[file.name] = error;
      } else {
        valid.push(file);
      }
    }

    if (Object.keys(errors).length > 0) {
      this.validationErrors.emit(errors);
    }

    if (valid.length > 0) {
      let picked = valid;
      const limit = this.maxCount();

      if (!this.multiple()) {
        if (picked.length > 1) {
          picked = picked.slice(0, 1);
        }
        this.clearFiles({ emit: false });
      } else if (this.filesMap().size + picked.length > limit) {
        picked = picked.slice(0, limit - this.filesMap().size);
      }

      this.setFiles(picked, { append: this.multiple() });
    }
  }

  private setFiles(files: readonly File[], options: { emit?: boolean; append?: boolean } = {}): void {
    const emit = options.emit ?? true;
    const append = options.append ?? false;

    this.filesMap.update((current) => {
      const next = append ? new Map(current) : new Map<string, StFileUploadItem>();
      if (!append) {
        for (const item of current.values()) {
          if (item.previewUrl) {
            URL.revokeObjectURL(item.previewUrl);
          }
        }
      }
      for (const file of files) {
        next.set(file.name, {
          file,
          progress: 100,
          error: false,
          previewUrl: stIsImageFile(file) ? URL.createObjectURL(file) : '',
        });
        this.fileAdded.emit(file.name);
      }
      return next;
    });

    this.syncFieldAndEmit(emit);
  }

  private clearFiles(options: { emit?: boolean } = {}): void {
    for (const item of this.filesMap().values()) {
      if (item.previewUrl) {
        URL.revokeObjectURL(item.previewUrl);
      }
    }
    this.filesMap.set(new Map());
    if (options.emit ?? true) {
      this.syncFieldAndEmit(true);
    }
  }

  private syncFieldAndEmit(emit = true): void {
    const files = [...this.filesMap().values()].map((item) => item.file);
    const primary = files[0] ?? null;
    this.fieldState.setValue(primary);
    if (emit) {
      this.filesChange.emit(files);
    }
  }
}
