import React from 'react';
import type { Metadata } from 'next';
import GalleryGrid from '@/components/GalleryGrid';
import Footer from '@/components/Footer';
import { getPublicGalleryItems, getPublicGalleryItemById } from '@/lib/publicGallery';

interface GalleryDetailPageProps {
  params: Promise<{ id: string }>;
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: GalleryDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const item = getPublicGalleryItemById(id);
  if (item) {
    return {
      title: `${item.title} | Visual Gallery | IIM Bhubaneswar`,
      description:
        item.description ||
        `Photographic record of ${item.title} at The Indian Institute of Metals, Bhubaneswar Chapter.`,
    };
  }
  return {
    title: 'Photographic Chronicle | IIM Bhubaneswar',
    description: 'Visual chronicle of metallurgical conferences, symposiums and chapter ceremonies.',
  };
}

export default async function GalleryDetailPage({ params }: GalleryDetailPageProps) {
  const { id } = await params;
  const items = getPublicGalleryItems();

  return (
    <>
      <main className="w-full pt-24 sm:pt-28 lg:pt-28 bg-surface min-h-screen">
        <GalleryGrid initialItems={items} initialSelectedId={id} />
      </main>
      <Footer />
    </>
  );
}
