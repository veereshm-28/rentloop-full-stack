import { FALLBACK_IMG } from './constants';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const ORIGIN = API.replace(/\/api\/?$/, '');

export const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN');
export const todayStr = () => new Date().toISOString().split('T')[0];

// Uploaded images are stored as "/api/images/<id>"; full links stay as they are
export const imgUrl = (src) => {
  if (!src) return FALLBACK_IMG;
  return src.startsWith('/') ? ORIGIN + src : src;
};

// Shrink a photo in the browser so uploads are fast (max 1400px, JPEG)
export function resizeImage(file, max = 1400, quality = 0.85) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('Could not process the image'))),
        'image/jpeg',
        quality
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('This file is not a valid image'));
    };
    img.src = url;
  });
}
