import { productAPI } from "@/services/api";

/** Resolve a stored image reference to a displayable URL.
 *  - If value is already an http(s) URL, return as-is. */
export async function resolveImageUrl(ref: string | null | undefined): Promise<string | null> {
  if (!ref) return null;
  if (/^https?:\/\//i.test(ref)) return ref;
  // If it's a legacy Supabase ref, we can't fetch it anymore without Supabase.
  // So we just return null or the ref itself if it's already a full URL.
  return ref;
}

export async function resolveMany(refs: (string | null | undefined)[]): Promise<(string | null)[]> {
  return Promise.all(refs.map(resolveImageUrl));
}

export function bucketUpload(bucket: "product-images" | "category-images") {
  return async (file: File): Promise<string> => {
    try {
      const res = await productAPI.uploadImage(file);
      return res.url; // Returns the full Cloudinary HTTPS URL
    } catch (error) {
      console.error("Upload failed", error);
      throw new Error(error.response?.data?.message || "Image upload failed");
    }
  };
}
