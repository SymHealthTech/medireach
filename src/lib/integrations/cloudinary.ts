import "server-only";
import { v2 as cloudinary } from "cloudinary";
import { requireEnv } from "@/lib/env";

/**
 * Cloudinary for portfolio images (doctor photos, gallery, award photos,
 * template previews). These are PUBLIC by design — they appear on public
 * pages and in Google — but uploads are still SIGNED by the server, so only a
 * signed-in admin can upload, only into our folders, and only images.
 *
 * Never upload patient photos or before/after images (NMC); the dashboard
 * says so next to every upload control.
 */

let configured = false;
function configure() {
  if (configured) return;
  cloudinary.config({
    cloud_name: requireEnv("CLOUDINARY_CLOUD_NAME"),
    api_key: requireEnv("CLOUDINARY_API_KEY"),
    api_secret: requireEnv("CLOUDINARY_API_SECRET"),
    secure: true,
  });
  configured = true;
}

/**
 * Store one drawn visiting-card file (src/lib/cards/store.ts) and return its
 * URL. PNGs are images; PDFs are raw files (Cloudinary withholds image-type
 * PDFs on free plans). The same public id is overwritten when the card
 * changes; the returned URL carries the new version, so no cache serves the old one.
 */
export async function uploadCardFile(publicId: string, bytes: Uint8Array, kind: "png" | "pdf"): Promise<string> {
  configure();
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          public_id: kind === "pdf" ? `${publicId}.pdf` : publicId,
          resource_type: kind === "pdf" ? "raw" : "image",
          overwrite: true,
          invalidate: true,
        },
        (err, res) => (err || !res ? reject(err ?? new Error("Cloudinary upload failed")) : resolve(res.secure_url)),
      )
      .end(Buffer.from(bytes));
  });
}

/** Remove a stored card file (see uploadCardFile: PDFs are raw files whose public id ends in .pdf). */
export async function deleteCardFile(publicId: string, kind: "png" | "pdf"): Promise<void> {
  configure();
  await cloudinary.uploader.destroy(kind === "pdf" ? `${publicId}.pdf` : publicId, { resource_type: kind === "pdf" ? "raw" : "image", invalidate: true });
}

export const UPLOAD_PURPOSES = ["doctor-photo", "gallery", "award", "interests", "template-preview", "logo", "cover", "intake"] as const;
export type UploadPurpose = (typeof UPLOAD_PURPOSES)[number];

const ALLOWED_FORMATS = "jpg,jpeg,png,webp,heic";

export interface SignedUploadParams {
  signature: string;
  timestamp: number;
  apiKey: string;
  cloudName: string;
  folder: string;
  allowedFormats: string;
}

/**
 * Params for a direct browser → Cloudinary upload. The signature covers the
 * folder, timestamp and allowed formats, so the client can't change them.
 */
export function createSignedUpload(purpose: UploadPurpose): SignedUploadParams {
  configure();
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = `medireach-portfolio/${purpose}`;
  const signature = cloudinary.utils.api_sign_request(
    { folder, timestamp, allowed_formats: ALLOWED_FORMATS },
    requireEnv("CLOUDINARY_API_SECRET"),
  );
  return {
    signature,
    timestamp,
    apiKey: requireEnv("CLOUDINARY_API_KEY"),
    cloudName: requireEnv("CLOUDINARY_CLOUD_NAME"),
    folder,
    allowedFormats: ALLOWED_FORMATS,
  };
}

