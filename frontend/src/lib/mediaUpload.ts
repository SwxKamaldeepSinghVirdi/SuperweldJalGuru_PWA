import type { QueryMediaFile } from '../types/jalguru';

export const MAX_MEDIA_BYTES = 104_857_600; // 100 MB

interface CloudinarySignResponse {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  resourceType: 'image' | 'video' | 'raw';
  maxFileSize: number;
  uploadUrl: string;
}

/**
 * Resize and compress an image file to WebP on the client before uploading.
 * Falls back to JPEG if the browser does not support WebP canvas encoding.
 */
export async function compressImageToWebp(
  file: File,
  maxDimension = 1600,
  quality = 0.8
): Promise<File> {
  if (!file.type.startsWith('image/')) {
    return file;
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          const ratio = Math.min(maxDimension / width, maxDimension / height);
          width = Math.max(1, Math.round(width * ratio));
          height = Math.max(1, Math.round(height * ratio));
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        const baseName = file.name.replace(/\.[^.]+$/, '') || 'photo';
        canvas.toBlob(
          (webpBlob) => {
            if (webpBlob && webpBlob.size > 0) {
              URL.revokeObjectURL(objectUrl);
              resolve(new File([webpBlob], `${baseName}.webp`, { type: 'image/webp' }));
              return;
            }
            canvas.toBlob(
              (jpegBlob) => {
                URL.revokeObjectURL(objectUrl);
                if (jpegBlob && jpegBlob.size > 0) {
                  resolve(new File([jpegBlob], `${baseName}.jpg`, { type: 'image/jpeg' }));
                } else {
                  resolve(file);
                }
              },
              'image/jpeg',
              quality
            );
          },
          'image/webp',
          quality
        );
      } catch {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

export function detectMediaKind(file: File): 'photo' | 'video' | 'audio' | 'document' {
  if (file.type.startsWith('video/')) return 'video';
  if (file.type.startsWith('audio/')) return 'audio';
  if (file.type.startsWith('image/')) return 'photo';

  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  if (['mp4', 'mov', 'webm', 'mkv', 'avi', 'm4v', '3gp'].includes(ext)) return 'video';
  if (['mp3', 'wav', 'ogg', 'm4a', 'aac', 'opus', 'flac'].includes(ext)) return 'audio';
  if (['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'heic', 'heif'].includes(ext)) return 'photo';
  return 'document';
}

/**
 * Upload photo (WebP-compressed), video, or audio directly to Cloudinary using a backend signature.
 * Reports upload percentage via onProgress (0..100).
 */
export async function uploadMediaToCloudinary(
  rawFile: File,
  onProgress?: (pct: number) => void
): Promise<QueryMediaFile> {
  if (rawFile.size > MAX_MEDIA_BYTES) {
    throw new Error('File exceeds the 100 MB limit. Please trim or choose a smaller file.');
  }

  const mediaKind = detectMediaKind(rawFile);
  const file = mediaKind === 'photo' ? await compressImageToWebp(rawFile) : rawFile;
  // Cloudinary stores both video and audio under resource_type = 'video'
  const resourceType: 'image' | 'video' | 'raw' =
    mediaKind === 'photo' ? 'image' : mediaKind === 'video' || mediaKind === 'audio' ? 'video' : 'raw';

  const signRes = await fetch('/api/uploads/sign', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ resourceType }),
  });
  if (!signRes.ok) {
    const err = await signRes.json().catch(() => ({}));
    throw new Error(err.detail || 'Could not initialize media upload.');
  }
  const signData = (await signRes.json()) as CloudinarySignResponse;

  const formData = new FormData();
  formData.append('file', file);
  formData.append('api_key', signData.apiKey);
  formData.append('timestamp', String(signData.timestamp));
  formData.append('signature', signData.signature);
  formData.append('folder', signData.folder);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', signData.uploadUrl);

    xhr.upload.onprogress = (evt) => {
      if (evt.lengthComputable && onProgress) {
        onProgress(Math.min(99, Math.round((evt.loaded / evt.total) * 100)));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const res = JSON.parse(xhr.responseText);
          onProgress?.(100);
          resolve({
            publicId: res.public_id,
            secureUrl: res.secure_url,
            resourceType,
            mediaKind,
            format: res.format || '',
            bytes: Number(res.bytes || file.size),
            originalName: file.name,
          });
        } catch {
          reject(new Error('Invalid response from Cloudinary upload.'));
        }
      } else {
        let msg = 'Media upload failed.';
        try {
          const err = JSON.parse(xhr.responseText);
          msg = err?.error?.message || msg;
        } catch {
          // ignore
        }
        reject(new Error(msg));
      }
    };

    xhr.onerror = () => reject(new Error('Network error during media upload.'));
    xhr.send(formData);
  });
}
