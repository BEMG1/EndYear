export type UploadStatus = 'idle' | 'uploading' | 'success' | 'error';

export interface PhotoItem {
  id: string;
  file: File;
  previewUrl: string;
  status: UploadStatus;
  progress: number;
  errorMessage?: string;
}

export interface UploadMetadata {
  author?: string;
  note?: string;
}

export interface UploadResult {
  fileId?: string;
  url?: string;
  name: string;
  simulated?: boolean;
}

export interface UploadedMemory {
  id: string;
  name: string;
  previewUrl: string;
  author?: string;
  note?: string;
  uploadedAt: number;
  driveUrl?: string;
  simulated?: boolean;
}
