import { supabase } from '@/lib/supabase';

const TARGET = 300 * 1024;          // aim for files under this
const MAX_SIDE = 1600;              // plenty for a full-width photo on a sharp screen
const MAX_INPUT = 30 * 1024 * 1024; // what we accept before shrinking
const MAX_UPLOAD = 5 * 1024 * 1024; // the storage bucket's own limit

const toBlob = (c: HTMLCanvasElement, type: string, q: number) => new Promise<Blob | null>((r) => c.toBlob(r, type, q));

function draw(img: ImageBitmap, side: number) {
  const k = Math.min(1, side / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(img.width * k));
  c.height = Math.max(1, Math.round(img.height * k));
  const g = c.getContext('2d')!;
  g.imageSmoothingQuality = 'high';
  g.drawImage(img, 0, 0, c.width, c.height);
  return c;
}

function hasTransparency(img: ImageBitmap) {
  const c = draw(img, 200);
  const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
  for (let i = 3; i < d.length; i += 4) if (d[i] < 250) return true;
  return false;
}

/** Shrink a photo in the browser: at most 1600px, WebP, about 300 KB or less. Keeps the original if that is already smaller. */
export async function compressImage(file: File): Promise<Blob> {
  // vector, animated and icon files would be ruined by a canvas
  if (/svg|gif|icon/.test(file.type)) return file;
  const storable = /^image\/(jpeg|png|webp)$/.test(file.type); // anything else (e.g. AVIF) must be converted
  let img: ImageBitmap;
  try { img = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { throw new Error('BAD_IMAGE'); }
  try {
    if (storable && file.size <= TARGET && Math.max(img.width, img.height) <= MAX_SIDE) return file;
    let type = 'image/webp';
    let best: Blob | null = null;
    for (const [side, quality] of [[MAX_SIDE, 0.82], [MAX_SIDE, 0.72], [1400, 0.7], [1200, 0.65]]) {
      const canvas = draw(img, side);
      let blob = await toBlob(canvas, type, quality);
      // Safari can't write WebP: use JPEG, or a smaller PNG when the picture is transparent
      if (blob && blob.type !== type) {
        type = hasTransparency(img) ? 'image/png' : 'image/jpeg';
        blob = await toBlob(canvas, type, quality);
      }
      if (blob && (!best || blob.size < best.size)) best = blob;
      if (best && best.size <= TARGET) break;
    }
    return best && (!storable || best.size < file.size) ? best : file;
  } finally { img.close(); }
}

const EXT: Record<string, string> = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/svg+xml': 'svg', 'image/gif': 'gif', 'image/x-icon': 'ico', 'image/vnd.microsoft.icon': 'ico' };

/** Compress, store in the media bucket and return the public URL. Throws an Error with a readable message. */
export async function uploadImage(file: File, folder: string, lang: 'ar' | 'en'): Promise<string> {
  const say = (en: string, ar: string) => new Error(`${file.name}: ${lang === 'ar' ? ar : en}`);
  if (file.size > MAX_INPUT) throw say('max 30 MB', 'أقصى حجم ٣٠ ميجا');
  let blob: Blob;
  try { blob = await compressImage(file); } catch { throw say('this photo type can’t be opened here — please use JPG or PNG', 'نوع الصورة ده مش بيفتح هنا — استخدمي JPG أو PNG'); }
  if (blob.size > MAX_UPLOAD) throw say('still over 5 MB after shrinking', 'لسه أكبر من ٥ ميجا بعد التصغير');
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${EXT[blob.type] || 'jpg'}`;
  const media = supabase.storage.from('media');
  const { error } = await media.upload(path, blob, { cacheControl: '31536000', contentType: blob.type });
  if (error) throw new Error(error.message);
  return media.getPublicUrl(path).data.publicUrl;
}
