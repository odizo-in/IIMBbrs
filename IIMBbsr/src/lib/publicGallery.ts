import fs from 'fs';
import path from 'path';

const IMAGE_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.gif',
  '.avif',
  '.svg',
]);

export interface PublicGalleryItem {
  _id: string;
  title: string;
  category: string;
  imageUrl: string;
  description?: string;
  eventDate?: string;
}

function getGalleryFolder(): string {
  const direct = path.join(process.cwd(), 'public', 'gallery');
  if (fs.existsSync(direct)) {
    return direct;
  }
  const workspace = path.join(process.cwd(), 'IIMBbsr', 'public', 'gallery');
  if (fs.existsSync(workspace)) {
    return workspace;
  }
  return direct;
}

function encodePublicRelUrl(relPosixPath: string): string {
  const segments = relPosixPath
    .split('/')
    .filter(Boolean)
    .map((seg) => encodeURIComponent(seg));
  return `/gallery/${segments.join('/')}`;
}

function formatPhotoMeta(
  fileName: string,
  relPosixPath: string,
  mtime: Date,
  index: number
): { title: string; category: string; eventDate: string } {
  const ext = path.extname(fileName);
  const baseName = fileName.slice(0, fileName.length - ext.length).trim();

  const parts = relPosixPath.split('/').filter(Boolean);
  const category = parts.length > 1 ? parts[0] : 'Chapter Gallery';

  const whatsappMatch = baseName.match(
    /^WhatsApp Image (\d{4}-\d{2}-\d{2})(?: at ([\d.]+(?:\s*[AP]M)?))?(?:\s*\((\d+)\))?/i
  );
  if (whatsappMatch) {
    const parsedDate = new Date(`${whatsappMatch[1]}T00:00:00.000Z`);
    const eventDate = Number.isNaN(parsedDate.getTime())
      ? mtime.toISOString()
      : parsedDate.toISOString();
    const numLabel = String(index + 1).padStart(2, '0');
    return {
      title: `IIM Bhubaneswar Chapter — Gallery Photo ${numLabel}`,
      category,
      eventDate,
    };
  }

  const cleanName = baseName
    .replace(/^\d{10,14}-/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return {
    title: cleanName
      ? cleanName.replace(/\b\w/g, (ch) => ch.toUpperCase())
      : `Chapter Photograph ${index + 1}`,
    category,
    eventDate: mtime.toISOString(),
  };
}

function collectFilesRecursively(
  dir: string,
  baseDir: string,
  results: { relPosixPath: string; fileName: string; mtime: Date }[]
) {
  if (!fs.existsSync(dir)) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFilesRecursively(fullPath, baseDir, results);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (IMAGE_EXTENSIONS.has(ext)) {
        const relPosixPath = path.relative(baseDir, fullPath).replace(/\\/g, '/');
        const stat = fs.statSync(fullPath);
        results.push({ relPosixPath, fileName: entry.name, mtime: stat.mtime });
      }
    }
  }
}

export function getPublicGalleryItems(): PublicGalleryItem[] {
  const galleryDir = getGalleryFolder();
  const collected: { relPosixPath: string; fileName: string; mtime: Date }[] = [];
  collectFilesRecursively(galleryDir, galleryDir, collected);

  collected.sort((a, b) =>
    a.relPosixPath.localeCompare(b.relPosixPath, undefined, { numeric: true, sensitivity: 'base' })
  );

  return collected.map((entry, idx) => {
    const { title, category, eventDate } = formatPhotoMeta(
      entry.fileName,
      entry.relPosixPath,
      entry.mtime,
      idx
    );

    return {
      _id: `photo-${Buffer.from(entry.relPosixPath, 'utf8').toString('base64url')}`,
      title,
      category,
      imageUrl: encodePublicRelUrl(entry.relPosixPath),
      description: 'Photographic record from The Indian Institute of Metals — Bhubaneswar Chapter.',
      eventDate,
    };
  });
}

export function getPublicGalleryItemById(id: string): PublicGalleryItem | null {
  return getPublicGalleryItems().find((item) => item._id === id) || null;
}
