import React from 'react';
import type { Metadata } from 'next';
import GalleryGrid from '@/components/GalleryGrid';
import Footer from '@/components/Footer';
import connectDB from '@/backend/db';
import { GalleryItem } from '@/backend/models/GalleryItem';
import { getLocalGalleryItemById } from '@/backend/utils/localGallery';

interface GalleryDetailPageProps {
  params: Promise<{ id: string }>;
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: GalleryDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  try {
    if (id.startsWith('local-')) {
      const localDoc = getLocalGalleryItemById(id);
      if (localDoc) {
        return {
          title: `${localDoc.title} | Visual Gallery | IIM Bhubaneswar`,
          description: localDoc.description,
        };
      }
    } else {
      await connectDB();
      const doc = await GalleryItem.findById(id).lean();
      if (doc) {
        return {
          title: `${doc.title} | Visual Gallery | IIM Bhubaneswar`,
          description:
            doc.description ||
            `Photographic record of ${doc.title} at The Indian Institute of Metals, Bhubaneswar Chapter.`,
        };
      }
    }
  } catch {
    // ignore
  }
  return {
    title: 'Photographic Chronicle | IIM Bhubaneswar',
    description: 'Visual chronicle of metallurgical conferences, symposiums and chapter ceremonies.',
  };
}

export default async function GalleryDetailPage({ params }: GalleryDetailPageProps) {
  const { id } = await params;

  return (
    <>
      <main className="w-full pt-24 sm:pt-28 lg:pt-28 bg-surface min-h-screen">
        <GalleryGrid initialSelectedId={id} />
      </main>
      <Footer />
    </>
  );
}
