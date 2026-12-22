import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

function getUploadsFolder(): string {
  const directPublic = path.join(process.cwd(), 'public');
  if (fs.existsSync(directPublic)) {
    return path.join(directPublic, 'uploads');
  }
  const workspacePublic = path.join(process.cwd(), 'IIMBbsr', 'public');
  if (fs.existsSync(workspacePublic)) {
    return path.join(workspacePublic, 'uploads');
  }
  return path.join(directPublic, 'uploads');
}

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

    const subFolder = rawFolder
      .trim()
      .replace(/\\/g, '/')
      .replace(/\.\./g, '')
      .split('/')
      .map((seg) => seg.replace(/[^a-zA-Z0-9_-]/g, ''))
      .filter(Boolean)
      .join('/');

    const uploadsRoot = getUploadsFolder();
    const targetDir = subFolder ? path.join(uploadsRoot, subFolder) : uploadsRoot;
    const publicUrl = subFolder
      ? `/uploads/${subFolder}/${encodeURIComponent(fileName)}`
      : `/uploads/${encodeURIComponent(fileName)}`;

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

    let decodedPath: string;
    try {
      decodedPath = decodeURIComponent(targetUrl.trim());
    } catch {
      decodedPath = targetUrl.trim();
    }

    if (!decodedPath.startsWith('/uploads/')) {
      return NextResponse.json(
        { success: false, error: 'Invalid upload file path' },
        { status: 400 }
      );
    }

    const uploadsRoot = path.resolve(getUploadsFolder());
    const relPath = decodedPath.slice('/uploads/'.length);
    const targetPath = path.resolve(uploadsRoot, relPath);

    if (!targetPath.startsWith(uploadsRoot + path.sep) || !fs.existsSync(targetPath)) {
      return NextResponse.json(
        { success: false, error: 'Local file not found or invalid path' },
        { status: 404 }
      );
    }

    await fs.promises.unlink(targetPath);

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
