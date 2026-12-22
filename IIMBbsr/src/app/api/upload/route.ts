import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import {
  getGalleryFolder,
  getUploadsFolder,
  deleteLocalPublicFileByUrl,
} from '@/backend/utils/localGallery';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const rawFolder = (formData.get('folder') as string) || '';
    const customName = formData.get('fileName') as string | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No file provided in form-data' },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const safeBaseName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const fileName = customName
      ? customName.replace(/[^a-zA-Z0-9.-]/g, '_')
      : `${Date.now()}-${safeBaseName}`;

    const cleanFolder = rawFolder
      .trim()
      .replace(/\\/g, '/')
      .replace(/^\/+|\/+$/g, '')
      .replace(/\.\./g, '');

    let targetDir: string;
    let publicUrl: string;

    if (cleanFolder.toLowerCase() === 'gallery') {
      targetDir = getGalleryFolder();
      publicUrl = `/gallery/${encodeURIComponent(fileName)}`;
    } else {
      const subFolder = cleanFolder
        .split('/')
        .map((seg) => seg.replace(/[^a-zA-Z0-9_-]/g, ''))
        .filter(Boolean)
        .join('/');
      targetDir = subFolder
        ? path.join(getUploadsFolder(), subFolder)
        : getUploadsFolder();
      publicUrl = subFolder
        ? `/uploads/${subFolder}/${encodeURIComponent(fileName)}`
        : `/uploads/${encodeURIComponent(fileName)}`;
    }

    await fs.promises.mkdir(targetDir, { recursive: true });
    await fs.promises.writeFile(path.join(targetDir, fileName), buffer);

    return NextResponse.json({
      success: true,
      message: 'File uploaded successfully to local storage',
      data: {
        fileId: publicUrl,
        name: fileName,
        url: publicUrl,
        thumbnailUrl: publicUrl,
        size: buffer.length,
        fileType: file.type,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Upload failed';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    let targetUrl = searchParams.get('url') || searchParams.get('fileId');

    if (!targetUrl) {
      try {
        const body = await req.json();
        targetUrl = body?.url || body?.fileId;
      } catch {
        // ignore if not json body
      }
    }

    if (!targetUrl) {
      return NextResponse.json(
        { success: false, error: 'File url or fileId is required to delete file' },
        { status: 400 }
      );
    }

    const deleted = deleteLocalPublicFileByUrl(targetUrl);
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: 'Local file not found or invalid path' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'File deleted successfully from local storage',
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Delete failed';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
