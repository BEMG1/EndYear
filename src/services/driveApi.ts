import type { UploadMetadata, UploadResult } from '../types';

const API_URL = import.meta.env.VITE_DRIVE_API_URL?.trim() || '';
const API_KEY = import.meta.env.VITE_DRIVE_API_KEY?.trim() || '';
const UPLOAD_MODE = import.meta.env.VITE_DRIVE_UPLOAD_MODE || 'multipart';
const FOLDER_ID = (import.meta.env.VITE_DRIVE_FOLDER_ID?.trim() || '').replace(/^.*folders\//, '');

export const isDriveConfigured = Boolean(API_URL);

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
    reader.readAsDataURL(file);
  });
}

function simulateUpload(
  file: File,
  onProgress: (progress: number) => void,
): Promise<UploadResult> {
  return new Promise((resolve) => {
    let current = 0;
    const step = () => {
      current = Math.min(100, current + Math.floor(14 + Math.random() * 20));
      onProgress(current);
      if (current >= 100) {
        resolve({
          name: file.name,
          simulated: true,
        });
      } else {
        window.setTimeout(step, 140 + Math.random() * 120);
      }
    };
    window.setTimeout(step, 120);
  });
}

function uploadMultipart(
  file: File,
  metadata: UploadMetadata,
  onProgress: (progress: number) => void,
): Promise<UploadResult> {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append('file', file, file.name);
    if (metadata.author) formData.append('author', metadata.author);
    if (metadata.note) formData.append('note', metadata.note);
    if (FOLDER_ID) formData.append('folderId', FOLDER_ID);
    formData.append('year', '2026');

    const xhr = new XMLHttpRequest();
    xhr.open('POST', API_URL, true);

    if (API_KEY) {
      xhr.setRequestHeader('Authorization', `Bearer ${API_KEY}`);
      xhr.setRequestHeader('x-api-key', API_KEY);
    }

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const percent = Math.round((event.loaded / event.total) * 100);
        onProgress(percent);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(100);
        try {
          const data = xhr.responseText ? JSON.parse(xhr.responseText) : {};
          resolve({
            fileId: data.fileId || data.id,
            url: data.url || data.webViewLink || data.link,
            name: data.name || file.name,
          });
        } catch {
          resolve({ name: file.name });
        }
      } else {
        reject(new Error(`Error del servidor (${xhr.status}).`));
      }
    };

    xhr.onerror = () => {
      reject(new Error('No se pudo conectar con la API de Google Drive.'));
    };

    xhr.send(formData);
  });
}

async function uploadBase64(
  file: File,
  metadata: UploadMetadata,
  onProgress: (progress: number) => void,
): Promise<UploadResult> {
  onProgress(18);
  const base64 = await fileToBase64(file);
  onProgress(48);

  const payload = {
    filename: file.name,
    mimeType: file.type || 'image/jpeg',
    data: base64,
    author: metadata.author || '',
    note: metadata.note || '',
    folderId: FOLDER_ID || undefined,
    year: '2026',
  };

  const isAppsScript = API_URL.includes('script.google.com');
  // Use text/plain only for Apps Script without API key to avoid CORS preflight.
  // Power Automate and REST APIs require application/json so the body is parsed as an Object.
  const headers: Record<string, string> = {
    'Content-Type': isAppsScript && !API_KEY ? 'text/plain;charset=utf-8' : 'application/json',
  };
  if (API_KEY) {
    headers.Authorization = `Bearer ${API_KEY}`;
    headers['x-api-key'] = API_KEY;
  }

  onProgress(72);
  const response = await fetch(API_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Error del servidor (${response.status}).`);
  }

  onProgress(100);
  try {
    const data = await response.json();
    return {
      fileId: data.fileId || data.id,
      url: data.url || data.webViewLink || data.link,
      name: data.name || file.name,
    };
  } catch {
    return { name: file.name };
  }
}

export async function uploadPhotoToDrive(
  file: File,
  metadata: UploadMetadata,
  onProgress: (progress: number) => void,
): Promise<UploadResult> {
  if (!isDriveConfigured) {
    return simulateUpload(file, onProgress);
  }

  if (UPLOAD_MODE === 'base64') {
    return uploadBase64(file, metadata, onProgress);
  }

  return uploadMultipart(file, metadata, onProgress);
}
