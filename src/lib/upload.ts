import { writeFile, mkdir } from "fs/promises";
import path from "path";

const UPLOAD_DIR = process.env.UPLOAD_DIR || "uploads";

export async function uploadBase64Image(
  base64Data: string,
  subfolder: string = "receipts"
): Promise<string> {
  const matches = base64Data.match(/^data:image\/(\w+);base64,(.+)$/);
  if (!matches) throw new Error("صورة غير صالحة");

  const ext = matches[1];
  const data = matches[2];
  const buffer = Buffer.from(data, "base64");

  const allowedFormats = ["jpg", "jpeg", "png", "webp"];
  if (!allowedFormats.includes(ext.toLowerCase())) {
    throw new Error("صيغة الصورة غير مدعومة. المدعومة: JPG, PNG, WEBP");
  }

  const uploadDir = path.join(process.cwd(), "public", UPLOAD_DIR, subfolder);
  await mkdir(uploadDir, { recursive: true });

  const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const filepath = path.join(uploadDir, filename);
  
  await writeFile(filepath, buffer);

  return `/${UPLOAD_DIR}/${subfolder}/${filename}`;
}

export function getUploadUrl(filepath: string): string {
  if (filepath.startsWith("http")) return filepath;
  return filepath;
}
