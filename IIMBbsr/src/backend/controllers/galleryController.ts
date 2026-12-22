import { NextRequest } from 'next/server';
import connectDB from '@/backend/db';
import { GalleryItem } from '@/backend/models/GalleryItem';
import { successResponse, errorResponse } from '@/backend/utils/apiResponse';
import { requireAuth } from '@/backend/middleware/authMiddleware';
import {
  scanPublicGallery,
  getLocalGalleryItemById,
  deleteLocalGalleryFileById,
  deleteLocalPublicFileByUrl,
  normalizeLocalUrl,
} from '@/backend/utils/localGallery';

export async function getGalleryItems(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');

    // 1. Read all images from public/gallery/ on disk
    const localItems = scanPublicGallery();

    // 2. Also fetch active MongoDB GalleryItems (excluding deprecated ImageKit URLs)
    type GalleryRow = {
      _id: unknown;
      title: string;
      category: string;
      imageUrl: string;
      description?: string;
      eventDate?: Date | string;
      orderIndex?: number;
      isActive?: boolean;
    };
    let dbItems: GalleryRow[] = [];
    try {
      await connectDB();
      const rows = await GalleryItem.find({ isActive: true })
        .sort({ orderIndex: 1, createdAt: -1 })
        .lean<GalleryRow[]>();
      dbItems = rows.filter((item) => !item.imageUrl?.includes('ik.imagekit.io'));
    } catch (dbErr) {
      console.warn('Gallery DB fetch warning (serving local public/gallery items):', dbErr);
    }

    // 3. Merge without duplicating files already represented in DB
    const dbUrls = new Set(
      dbItems.map((item) => normalizeLocalUrl(item.imageUrl || ''))
    );
    const unmatchedLocalItems = localItems.filter(
      (local) => !dbUrls.has(normalizeLocalUrl(local.imageUrl))
    );

    let combined = [...dbItems, ...unmatchedLocalItems];

    if (category && category !== 'All') {
      const target = category.toLowerCase();
      combined = combined.filter(
        (item) => String(item.category || '').toLowerCase() === target
      );
    }

    return successResponse(combined);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to fetch gallery items';
    return errorResponse(message, 500);
  }
}

export async function getGalleryItemById(id: string) {
  try {
    if (id.startsWith('local-')) {
      const localItem = getLocalGalleryItemById(id);
      if (!localItem) {
        return errorResponse('Gallery item not found', 404);
      }
      return successResponse(localItem);
    }

    await connectDB();
    const item = await GalleryItem.findById(id);
    if (!item) {
      return errorResponse('Gallery item not found', 404);
    }
    return successResponse(item);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Invalid gallery item ID';
    return errorResponse(message, 500);
  }
}

export async function createGalleryItem(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!auth.authenticated) {
    return errorResponse(auth.error || 'Unauthorized', 401);
  }

  try {
    await connectDB();
    const body = await req.json();
    const item = await GalleryItem.create(body);
    return successResponse(item, 'Gallery item added', 201);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to add gallery item';
    return errorResponse(message, 400);
  }
}

export async function updateGalleryItem(req: NextRequest, id: string) {
  const auth = await requireAuth(req);
  if (!auth.authenticated) {
    return errorResponse(auth.error || 'Unauthorized', 401);
  }

  try {
    await connectDB();
    const body = await req.json();

    // Promote a local public/gallery file to a MongoDB GalleryItem when customized in Admin
    if (id.startsWith('local-')) {
      const localItem = getLocalGalleryItemById(id);
      if (!localItem) {
        return errorResponse('Gallery item not found', 404);
      }
      const createdOrUpdated = await GalleryItem.findOneAndUpdate(
        { imageUrl: localItem.imageUrl },
        {
          title: body.title || localItem.title,
          category: body.category || localItem.category,
          description: body.description ?? localItem.description,
          imageUrl: body.imageUrl || localItem.imageUrl,
          eventDate: body.eventDate || localItem.eventDate,
          isActive: body.isActive !== undefined ? body.isActive : true,
        },
        { upsert: true, new: true, runValidators: true }
      );
      return successResponse(createdOrUpdated, 'Gallery item updated');
    }

    const updated = await GalleryItem.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      return errorResponse('Gallery item not found', 404);
    }
    return successResponse(updated, 'Gallery item updated');
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to update gallery item';
    return errorResponse(message, 400);
  }
}

export async function deleteGalleryItem(req: NextRequest, id: string) {
  const auth = await requireAuth(req);
  if (!auth.authenticated) {
    return errorResponse(auth.error || 'Unauthorized', 401);
  }

  try {
    if (id.startsWith('local-')) {
      const deleted = deleteLocalGalleryFileById(id);
      if (!deleted) {
        return errorResponse('Gallery file not found', 404);
      }
      return successResponse(null, 'Gallery photo deleted from public/gallery');
    }

    await connectDB();
    const deleted = await GalleryItem.findByIdAndDelete(id);
    if (!deleted) {
      return errorResponse('Gallery item not found', 404);
    }

    // Also remove local file on disk if this record pointed to a local gallery/upload path
    if (deleted.imageUrl) {
      deleteLocalPublicFileByUrl(deleted.imageUrl);
    }

    return successResponse(null, 'Gallery item deleted');
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to delete gallery item';
    return errorResponse(message, 500);
  }
}
