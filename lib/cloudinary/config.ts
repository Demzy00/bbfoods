/**
 * Cloudinary configuration.
 * Use next-cloudinary's <CldImage> and <CldUploadWidget> components in the UI.
 * Server-side uploads (e.g., admin panel) use this config.
 */

export const CLOUDINARY_CONFIG = {
  cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME!,
  apiKey: process.env.CLOUDINARY_API_KEY!,
  apiSecret: process.env.CLOUDINARY_API_SECRET!,
} as const;

/** Cloudinary transformation presets */
export const CLOUDINARY_PRESETS = {
  product: {
    width: 800,
    height: 800,
    crop: 'fill',
    quality: 'auto',
    format: 'auto',
  },
  thumbnail: {
    width: 200,
    height: 200,
    crop: 'fill',
    quality: 'auto',
    format: 'auto',
  },
  hero: {
    width: 1200,
    height: 600,
    crop: 'fill',
    quality: 'auto',
    format: 'auto',
  },
} as const;

/** Build a Cloudinary URL from a public ID */
export function buildCloudinaryUrl(
  publicId: string,
  preset: keyof typeof CLOUDINARY_PRESETS = 'product'
): string {
  const { cloudName } = CLOUDINARY_CONFIG;
  const { width, height, crop, quality, format } = CLOUDINARY_PRESETS[preset];
  return `https://res.cloudinary.com/${cloudName}/image/upload/c_${crop},w_${width},h_${height},q_${quality},f_${format}/${publicId}`;
}
