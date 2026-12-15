// Image handling for drag-and-drop / paste / picker uploads.
import { CFG } from './github.js';
import { slugify } from './posts.js';

const MAX_EDGE = 2400;
const RESIZE_OVER_BYTES = 1.5 * 1024 * 1024;

const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif', 'image/svg+xml': '.svg', 'image/avif': '.avif' };

export function isImageFile(f) {
  return f && /^image\//.test(f.type);
}

/** Shrinks big photos (phone cameras) so the site stays fast. Small files and GIF/SVG pass through. */
export async function prepareImage(file) {
  const type = file.type;
  const passthrough = { blob: file, type, ext: EXT[type] || `.${(file.name.split('.').pop() || 'img').toLowerCase()}` };
  if (!/^image\/(jpeg|png|webp)$/.test(type) || typeof createImageBitmap !== 'function') return passthrough;
  let bmp;
  try {
    bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    return passthrough;
  }
  const scale = Math.min(1, MAX_EDGE / Math.max(bmp.width, bmp.height));
  if (scale === 1 && file.size <= RESIZE_OVER_BYTES) {
    bmp.close?.();
    return passthrough;
  }
  const w = Math.round(bmp.width * scale);
  const h = Math.round(bmp.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const outType = type === 'image/png' ? 'image/png' : 'image/jpeg';
  if (outType === 'image/jpeg') {
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, w, h);
  }
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close?.();
  const blob = await new Promise((r) => canvas.toBlob(r, outType, 0.86));
  if (!blob || (blob.size >= file.size && scale === 1)) return passthrough;
  return { blob, type: outType, ext: EXT[outType] };
}

export function imagePathFor(file, ext, d = new Date()) {
  const base = slugify((file.name || 'image').replace(/\.[^.]+$/, '')).slice(0, 40) || 'image';
  const rand = Math.random().toString(36).slice(2, 6);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${CFG.imgDir}/${y}/${m}/${base}-${rand}${ext}`;
}

export function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1] || '');
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

export function mimeFromPath(path) {
  const ext = path.split('.').pop().toLowerCase();
  return { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', svg: 'image/svg+xml', avif: 'image/avif' }[ext] || 'application/octet-stream';
}
