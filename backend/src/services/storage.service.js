import crypto from 'crypto';
import { supabase } from '../config/supabase.js';

export const PRODUCT_IMAGES_BUCKET = 'product-images';

// Called once at server startup. Product photos are public-facing content
// (same trust level as the LoremFlickr URLs already stored on products), so
// the bucket is public - this never touches anything the service-role-only
// tables protect.
export async function ensureProductImagesBucket() {
  const { data: buckets, error: listError } = await supabase.storage.listBuckets();
  if (listError) {
    console.error('Could not list storage buckets:', listError.message);
    return;
  }
  if (buckets.some((b) => b.name === PRODUCT_IMAGES_BUCKET)) return;

  const { error: createError } = await supabase.storage.createBucket(PRODUCT_IMAGES_BUCKET, {
    public: true,
    fileSizeLimit: '5MB',
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  });
  if (createError) console.error('Could not create product-images bucket:', createError.message);
}

export async function uploadProductImage(buffer, mimetype, originalName) {
  const ext = (originalName.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
  const filename = `${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .upload(filename, buffer, { contentType: mimetype, upsert: false });
  if (error) throw error;

  const { data } = supabase.storage.from(PRODUCT_IMAGES_BUCKET).getPublicUrl(filename);
  return data.publicUrl;
}
