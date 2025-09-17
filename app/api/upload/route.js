
import { getAuthUser } from '@/lib/auth.js';
import { v2 as cloudinary } from 'cloudinary';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

export const runtime = 'nodejs';

export async function POST(request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { 'content-type': 'application/json' } });
    }

    const form = await request.formData();
    const file = form.get('file');
    if (!file || typeof file === 'string') {
      return new Response(JSON.stringify({ error: 'No file provided' }), { status: 400, headers: { 'content-type': 'application/json' } });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Simple hard cap: 10 MB for any file
    const MAX_BYTES = 10 * 1024 * 1024;
    if (buffer.length > MAX_BYTES) {
      return new Response(JSON.stringify({
        error: 'File too large',
        detail: `Max size is 10 MB. Your file is ${Math.round(buffer.length / 1024 / 1024)} MB.`
      }), { status: 413, headers: { 'content-type': 'application/json' } });
    }

    // Cloudinary branch
    if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
      try {
        cloudinary.config({
          cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
          api_key: process.env.CLOUDINARY_API_KEY,
          api_secret: process.env.CLOUDINARY_API_SECRET
        });
        const folder = process.env.CLOUDINARY_FOLDER || 'proper-portfolio';
        const result = await new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            { folder, resource_type: 'auto' },
            (error, res) => error ? reject(error) : resolve(res)
          );
          stream.end(buffer);
        });
        return new Response(JSON.stringify({ url: result.secure_url }), { status: 201, headers: { 'content-type': 'application/json' } });
      } catch (e) {
        return new Response(JSON.stringify({ error: 'Cloudinary upload failed', detail: String(e?.message || e) }), { status: 502, headers: { 'content-type': 'application/json' } });
      }
    }

    // Local dev fallback
    try {
      const name = crypto.randomBytes(8).toString('hex');
      const targetDir = path.join(process.cwd(), 'public', 'uploads');
      await mkdir(targetDir, { recursive: true });
      const fullPath = path.join(targetDir, name);
      await writeFile(fullPath, buffer);
      return new Response(JSON.stringify({ url: `/uploads/${name}` }), { status: 201, headers: { 'content-type': 'application/json' } });
    } catch (e) {
      return new Response(JSON.stringify({ error: 'Local file save failed', detail: String(e?.message || e) }), { status: 500, headers: { 'content-type': 'application/json' } });
    }
  } catch (e) {
    return new Response(JSON.stringify({ error: 'Unexpected error', detail: String(e?.message || e) }), { status: 500, headers: { 'content-type':'application/json' } });
  }
}
