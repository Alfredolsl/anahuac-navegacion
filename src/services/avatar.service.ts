import { Preferences } from '@capacitor/preferences';

/**
 * Foto de perfil. Se guarda en el dispositivo, separada por cuenta, ya recortada y reducida para que pese
 * pocos KB. Al conectar un backend, aquí se subiría al servidor.
 */

const KEY_PREFIX = 'anahuac.avatar.';
/** Lado del cuadrado final, en píxeles (suficiente para el avatar en pantallas de alta densidad). */
export const AVATAR_SIZE = 256;
/** Tamaño máximo del archivo original. */
export const MAX_SOURCE_BYTES = 10 * 1024 * 1024;

export class AvatarError extends Error {
  constructor(readonly code: 'type' | 'size' | 'decode') {
    super(code);
  }
}

/** "Natalia Limón" → "NL"; "Natalia" → "N". */
export function initials(name: string | undefined): string {
  const words = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : '';
  return `${first}${last}`.toLocaleUpperCase('es-MX');
}

export function avatarErrorMessage(error: AvatarError): string {
  if (error.code === 'size') return 'La imagen debe pesar menos de 10 MB.';
  return 'No pudimos leer esa imagen. Usa una foto JPG o PNG.';
}

function loadImage(file: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new AvatarError('decode'));
    };
    image.src = url;
  });
}

/** Recorta un cuadrado al centro y lo reduce a AVATAR_SIZE. Devuelve un data URL JPEG. */
export async function toAvatar(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new AvatarError('type');
  if (file.size > MAX_SOURCE_BYTES) throw new AvatarError('size');

  const image = await loadImage(file);
  const side = Math.min(image.naturalWidth, image.naturalHeight);
  if (!side) throw new AvatarError('decode');

  const canvas = document.createElement('canvas');
  canvas.width = AVATAR_SIZE;
  canvas.height = AVATAR_SIZE;
  const context = canvas.getContext('2d');
  if (!context) throw new AvatarError('decode');
  context.imageSmoothingQuality = 'high';
  context.drawImage(
    image,
    (image.naturalWidth - side) / 2,
    (image.naturalHeight - side) / 2,
    side,
    side,
    0,
    0,
    AVATAR_SIZE,
    AVATAR_SIZE,
  );
  return canvas.toDataURL('image/jpeg', 0.85);
}

export async function loadAvatar(email: string): Promise<string | null> {
  const { value } = await Preferences.get({ key: KEY_PREFIX + email });
  return value && value.startsWith('data:image/') ? value : null;
}

export function saveAvatar(email: string, dataUrl: string): Promise<void> {
  return Preferences.set({ key: KEY_PREFIX + email, value: dataUrl });
}

export function removeAvatar(email: string): Promise<void> {
  return Preferences.remove({ key: KEY_PREFIX + email });
}
