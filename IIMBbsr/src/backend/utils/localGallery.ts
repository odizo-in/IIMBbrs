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

export interface LocalGalleryItem {
  _id: string;
  title: string;
  category: string;
  imageUrl: string;
  description: string;
  eventDate: string;
  orderIndex: number;
  isActive: boolean;
  isLocalFile: true;
  fileName: string;
  createdAt: string;
  updatedAt: string;
}

export function getPublicRoot(): string {
  const directPublic = path.join(process.cwd(), 'public');
  if (fs.existsSync(directPublic)) {
    return directPublic;
  }
  const workspacePublic = path.join(process.cwd(), 'IIMBbsr', 'public');
  if (fs.existsSync(workspacePublic)) {
    return workspacePublic;
  }
  return directPublic;
}

export function getGalleryFolder(): string {
  return path.join(getPublicRoot(), 'gallery');
}

export function getUploadsFolder(): string {
  return path.join(getPublicRoot(), 'uploads');
}

export function encodePublicRelUrl(prefix: string, relPosixPath: string): string {
  const segments = relPosixPath
    .split('/')
    .filter(Boolean)
    .map((seg) => encodeURIComponent(seg));
  return `${prefix}/${segments.join('/')}`;
}

export function normalizeLocalUrl(url: string): string {
  if (!url) return '';
  try {
    return decodeURIComponent(url.trim()).replace(/\\/g, '/').toLowerCase();
  } catch {
    return url.trim().replace(/\\/g, '/').toLowerCase();
  }
}

export function encodeLocalGalleryId(relPosixPath: string): string {
  return `local-${Buffer.from(relPosixPath, 'utf8').toString('base64url')}`;
}

export function decodeLocalGalleryId(id: string): string | null {
  if (!id || !id.startsWith('local-')) return null;
  try {
    const encoded = id.slice('local-'.length);
    const decoded = Buffer.from(encoded, 'base64url').toString('utf8');
    if (!decoded || decoded.includes('..') || path.isAbsolute(decoded)) {
      return null;
    }
    return decoded.replace(/\\/g, '/');
  } catch {
    return null;
  }
}

function formatPhotoMeta(
  fileName: string,
  relPosixPath: string,
  mtime: Date,
  index: number
): { title: string; category: string; eventDate: string } {
  const ext = path.extname(fileName);
  const baseName = fileName.slice(0, fileName.length - ext.length).trim();

  // Subfolder becomes category if nested inside public/gallery/<Category>/...
  const parts = relPosixPath.split('/').filter(Boolean);
  const category = parts.length > 1 ? parts[0] : 'Chapter Gallery';

  // Detect WhatsApp image pattern: "WhatsApp Image YYYY-MM-DD at HH.MM.SS AM"
  const whatsappMatch = baseName.match(
    /^WhatsApp Image (\d{4}-\d{2}-\d{2})(?: at ([\d.]+(?:\s*[AP]M)?))?(?:\s*\((\d+)\))?/i
  );
  if (whatsappMatch) {
    const datePart = whatsappMatch[1];
    const parsedDate = new Date(`${datePart}T00:00:00.000Z`);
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

  // Strip timestamp prefix like "1734849301234-" if uploaded via admin
  const cleanName = baseName
    .replace(/^\d{10,14}-/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const title = cleanName
    ? cleanName.replace(/\b\w/g, (ch) => ch.toUpperCase())
    : `Chapter Photograph ${index + 1}`;

  return {
    title,
    category,
    eventDate: mtime.toISOString(),
  };
}

function collectFilesRecursively(
  dir: string,
  baseDir: string,
  results: { fullPath: string; relPosixPath: string; fileName: string; stat: fs.Stats }[]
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
        results.push({ fullPath, relPosixPath, fileName: entry.name, stat });
      }
    }
  }
}

export function scanPublicGallery(): LocalGalleryItem[] {
  const galleryDir = getGalleryFolder();
  const collected: { fullPath: string; relPosixPath: string; fileName: string; stat: fs.Stats }[] = [];
  collectFilesRecursively(galleryDir, galleryDir, collected);

  collected.sort((a, b) =>
    a.relPosixPath.localeCompare(b.relPosixPath, undefined, { numeric: true, sensitivity: 'base' })
  );

  return collected.map((entry, idx) => {
    const { title, category, eventDate } = formatPhotoMeta(
      entry.fileName,
      entry.relPosixPath,
      entry.stat.mtime,
      idx
    );
    const isoTime = entry.stat.mtime.toISOString();

    return {
      _id: encodeLocalGalleryId(entry.relPosixPath),
      title,
      category,
      imageUrl: encodePublicRelUrl('/gallery', entry.relPosixPath),
      description: 'Photographic record from The Indian Institute of Metals — Bhubaneswar Chapter.',
      eventDate,
      orderIndex: idx,
      isActive: true,
      isLocalFile: true,
      fileName: entry.fileName,
      createdAt: entry.stat.birthtime ? entry.stat.birthtime.toISOString() : isoTime,
      updatedAt: isoTime,
    };
  });
}

export function getLocalGalleryItemById(id: string): LocalGalleryItem | null {
  const relPosixPath = decodeLocalGalleryId(id);
  if (!relPosixPath) return null;

  const galleryDir = path.resolve(getGalleryFolder());
  const targetPath = path.resolve(galleryDir, relPosixPath);
  if (!targetPath.startsWith(galleryDir + path.sep)) {
    return null;
  }

  if (!fs.existsSync(targetPath)) {
    return null;
  }

  // Scan to preserve consistent numbering and title with gallery list
  const allItems = scanPublicGallery();
  return allItems.find((item) => item._id === id) || null;
}

export function deleteLocalGalleryFileById(id: string): boolean {
  const relPosixPath = decodeLocalGalleryId(id);
  if (!relPosixPath) return false;

  const galleryDir = path.resolve(getGalleryFolder());
  const targetPath = path.resolve(galleryDir, relPosixPath);
  if (!targetPath.startsWith(galleryDir + path.sep)) {
    return false;
  }

  if (!fs.existsSync(targetPath)) {
    return false;
  }

  fs.unlinkSync(targetPath);
  return true;
}

export function deleteLocalPublicFileByUrl(url: string): boolean {
  if (!url) return false;
  let decodedPath: string;
  try {
    decodedPath = decodeURIComponent(url.trim());
  } catch {
    decodedPath = url.trim();
  }

  if (!decodedPath.startsWith('/gallery/') && !decodedPath.startsWith('/uploads/')) {
    return false;
  }

  const publicRoot = path.resolve(getPublicRoot());
  const allowedGallery = path.resolve(getGalleryFolder());
  const allowedUploads = path.resolve(getUploadsFolder());
  const targetPath = path.resolve(publicRoot, decodedPath.replace(/^\/+/, ''));

  const insideGallery = targetPath.startsWith(allowedGallery + path.sep);
  const insideUploads = targetPath.startsWith(allowedUploads + path.sep);
  if (!insideGallery && !insideUploads) {
    return false;
  }

  if (!fs.existsSync(targetPath)) {
    return false;
  }

  fs.unlinkSync(targetPath);
  return true;
}
