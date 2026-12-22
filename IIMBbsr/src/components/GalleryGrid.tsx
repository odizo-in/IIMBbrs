'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import PageHeader, { EmptyState } from '@/components/PageHeader';
import {
  Calendar,
  X,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Share2,
  Check,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  LayoutGrid,
  Download,
  ArrowLeft,
} from 'lucide-react';

export interface GalleryItemData {
  _id: string;
  title: string;
  category: string;
  imageUrl: string;
  description?: string;
  eventDate?: string;
}

interface GalleryGridProps {
  initialItems: GalleryItemData[];
  initialSelectedId?: string;
}

export default function GalleryGrid({ initialItems, initialSelectedId }: GalleryGridProps) {
  const router = useRouter();
  const items = initialItems;
  const [category, setCategory] = useState('All');
  const [selectedItem, setSelectedItem] = useState<GalleryItemData | null>(() =>
    initialSelectedId
      ? initialItems.find((i) => i._id === initialSelectedId) || null
      : null
  );
  const [copiedLink, setCopiedLink] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showThumbnails, setShowThumbnails] = useState(true);
  const thumbnailStripRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialSelectedId) {
      const found = items.find((i) => i._id === initialSelectedId) || null;
      setSelectedItem(found);
    }
  }, [initialSelectedId, items]);

  const categories = ['All', ...Array.from(new Set(items.map((i) => i.category)))];
  const shown = category === 'All' ? items : items.filter((i) => i.category === category);

  const currentIndex = selectedItem ? shown.findIndex((i) => i._id === selectedItem._id) : -1;

  const handleOpenPhoto = useCallback((item: GalleryItemData) => {
    setSelectedItem(item);
    setZoom(1);
    if (typeof window !== 'undefined') {
      window.history.pushState({ galleryModal: true }, '', `/gallery/${item._id}`);
    }
  }, []);

  const handleClosePhoto = useCallback(() => {
    setSelectedItem(null);
    setZoom(1);
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
    if (initialSelectedId) {
      router.push('/gallery');
    } else if (typeof window !== 'undefined') {
      window.history.pushState({ galleryModal: false }, '', '/gallery');
    }
  }, [initialSelectedId, router]);

  const handlePrevPhoto = useCallback(
    (e?: React.MouseEvent) => {
      e?.stopPropagation();
      if (shown.length <= 1) return;
      const prevIndex = (currentIndex - 1 + shown.length) % shown.length;
      const prev = shown[prevIndex];
      setSelectedItem(prev);
      setZoom(1);
      if (typeof window !== 'undefined') {
        window.history.pushState({ galleryModal: true }, '', `/gallery/${prev._id}`);
      }
    },
    [currentIndex, shown]
  );

  const handleNextPhoto = useCallback(
    (e?: React.MouseEvent) => {
      e?.stopPropagation();
      if (shown.length <= 1) return;
      const nextIndex = (currentIndex + 1) % shown.length;
      const next = shown[nextIndex];
      setSelectedItem(next);
      setZoom(1);
      if (typeof window !== 'undefined') {
        window.history.pushState({ galleryModal: true }, '', `/gallery/${next._id}`);
      }
    },
    [currentIndex, shown]
  );

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 0.3, 3));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 0.3, 0.7));
  const resetZoom = () => setZoom(1);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  // Scroll active thumbnail into view
  useEffect(() => {
    if (!selectedItem || !thumbnailStripRef.current) return;
    const activeThumb = thumbnailStripRef.current.querySelector(`[data-thumb-id="${selectedItem._id}"]`);
    if (activeThumb) {
      activeThumb.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [selectedItem]);

  // Keyboard navigation & body scroll lock
  useEffect(() => {
    if (!selectedItem) {
      document.body.style.overflow = '';
      return;
    }
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClosePhoto();
      if (e.key === 'ArrowLeft') handlePrevPhoto();
      if (e.key === 'ArrowRight') handleNextPhoto();
      if (e.key === '+' || e.key === '=') handleZoomIn();
      if (e.key === '-' || e.key === '_') handleZoomOut();
      if (e.key === '0') resetZoom();
    };

    const handlePopState = () => {
      if (window.location.pathname === '/gallery') {
        setSelectedItem(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('popstate', handlePopState);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('popstate', handlePopState);
    };
  }, [selectedItem, handleClosePhoto, handlePrevPhoto, handleNextPhoto]);

  const handleCopyLink = () => {
    if (!selectedItem || typeof window === 'undefined') return;
    const url = `${window.location.origin}/gallery/${selectedItem._id}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    });
  };

  return (
    <>
      <PageHeader
        crumb="Gallery"
        title="Photographs"
        intro="Photographs from chapter meetings, lectures, quizzes and conferences."
      >
        {categories.length > 2 && (
          <div className="mt-8 flex flex-wrap gap-2" role="tablist">
            {categories.map((c) => (
              <button
                key={c}
                role="tab"
                aria-selected={category === c}
                onClick={() => setCategory(c)}
                className={`rounded-md border px-3 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer ${
                  category === c
                    ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                    : 'border-stone-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-stone-50'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        )}
      </PageHeader>

      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
        {shown.length === 0 ? (
          <EmptyState>No photographs have been added yet.</EmptyState>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((item) => (
              <li key={item._id} className="h-full">
                <button
                  type="button"
                  onClick={() => handleOpenPhoto(item)}
                  aria-label={item.title}
                  className="group relative block w-full aspect-[4/3] overflow-hidden rounded-2xl bg-stone-100 shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-200/80 hover:-translate-y-1 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  {/* Pure Full-Bleed Image Without Any Text Overlay */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />

                  {/* Subtle Center Zoom Icon on Hover Only */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-11 h-11 rounded-full bg-white/85 backdrop-blur-md border border-white/60 flex items-center justify-center shadow-lg opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300">
                      <ZoomIn className="w-5 h-5 text-primary" />
                    </div>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Signature LightGallery Lightbox Modal - Transparent Frosted Glass & Light Theme */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-xl flex flex-col justify-between select-none animate-in fade-in duration-200"
          onClick={handleClosePhoto}
          role="dialog"
          aria-modal="true"
          aria-label={selectedItem.title}
        >
          {/* 1. LightGallery Top Control Bar - Soft Translucent Light Header */}
          <header
            className="w-full px-4 py-3 bg-white/85 backdrop-blur-md border-b border-slate-200/80 shadow-xs flex items-center justify-between z-30 shrink-0 text-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Left: Back to Gallery button, Counter & Category */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={handleClosePhoto}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-200/80 transition shadow-xs cursor-pointer shrink-0"
                title="Return to Gallery"
              >
                <ArrowLeft className="w-4 h-4 text-slate-700" />
                <span>Back to Gallery</span>
              </button>

              <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-200 hidden xs:inline">
                {currentIndex !== -1 ? `${currentIndex + 1} / ${shown.length}` : '1 / 1'}
              </span>
              {selectedItem.category && (
                <span className="hidden sm:inline-flex text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                  {selectedItem.category}
                </span>
              )}
            </div>

            {/* Middle: Title preview */}
            <div className="hidden md:block truncate max-w-md text-xs font-semibold text-slate-800">
              {selectedItem.title}
            </div>

            {/* Right: Signature LightGallery Controls (Zoom, Fullscreen, Download, Share, Thumbnails, Close) */}
            <div className="flex items-center gap-1 text-slate-600">
              <button
                type="button"
                onClick={handleZoomIn}
                className="p-2 rounded-lg hover:text-slate-900 hover:bg-slate-100/90 border border-transparent hover:border-slate-200/60 transition cursor-pointer"
                title="Zoom In (+)"
              >
                <ZoomIn className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleZoomOut}
                className="p-2 rounded-lg hover:text-slate-900 hover:bg-slate-100/90 border border-transparent hover:border-slate-200/60 transition cursor-pointer"
                title="Zoom Out (-)"
              >
                <ZoomOut className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={toggleFullscreen}
                className="hidden sm:inline-flex p-2 rounded-lg hover:text-slate-900 hover:bg-slate-100/90 border border-transparent hover:border-slate-200/60 transition cursor-pointer"
                title="Toggle Fullscreen"
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>

              <a
                href={selectedItem.imageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg hover:text-slate-900 hover:bg-slate-100/90 border border-transparent hover:border-slate-200/60 transition cursor-pointer"
                title="Open original resolution"
              >
                <ExternalLink className="w-4 h-4" />
              </a>

              <a
                href={selectedItem.imageUrl}
                download
                className="hidden sm:inline-flex p-2 rounded-lg hover:text-slate-900 hover:bg-slate-100/90 border border-transparent hover:border-slate-200/60 transition cursor-pointer"
                title="Download photo"
              >
                <Download className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={handleCopyLink}
                className="p-2 rounded-lg hover:text-slate-900 hover:bg-slate-100/90 border border-transparent hover:border-slate-200/60 transition cursor-pointer"
                title="Share link"
              >
                {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => setShowThumbnails((prev) => !prev)}
                className={`p-2 rounded-lg transition cursor-pointer ${
                  showThumbnails ? 'bg-primary/10 text-primary border border-primary/20' : 'hover:text-slate-900 hover:bg-slate-100/90 border border-transparent'
                }`}
                title="Toggle Thumbnails"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleClosePhoto}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 text-slate-700 text-xs font-semibold transition cursor-pointer ml-1"
                title="Close (Esc)"
              >
                <X className="w-4 h-4" />
                <span className="hidden sm:inline">Close</span>
              </button>
            </div>
          </header>

          {/* 2. LightGallery Central Photo Stage - Transparent & Crisp Focus */}
          <div
            className="relative flex-1 w-full flex items-center justify-center overflow-hidden p-2 sm:p-6"
            onClick={(e) => {
              if (e.target === e.currentTarget) handleClosePhoto();
            }}
          >
            {/* Prev Chevron */}
            {shown.length > 1 && (
              <button
                type="button"
                onClick={handlePrevPhoto}
                className="absolute left-3 sm:left-6 z-30 p-3 sm:p-3.5 rounded-full bg-white/90 hover:bg-white text-slate-800 border border-slate-200/80 backdrop-blur-md transition shadow-xl cursor-pointer hover:scale-110 active:scale-95"
                title="Previous (Left Arrow)"
              >
                <ChevronLeft className="w-6 h-6 text-slate-800" />
              </button>
            )}

            {/* Main High-Res Image Viewport with Smooth Zoom */}
            <div
              className="relative max-w-full max-h-full flex items-center justify-center transition-transform duration-200 ease-out"
              style={{ transform: `scale(${zoom})` }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedItem.imageUrl}
                alt={selectedItem.title}
                className="max-h-[64vh] sm:max-h-[70vh] w-auto max-w-[92vw] object-contain rounded-2xl shadow-2xl transition-all duration-300 ring-1 ring-black/10"
              />
            </div>

            {/* Next Chevron */}
            {shown.length > 1 && (
              <button
                type="button"
                onClick={handleNextPhoto}
                className="absolute right-3 sm:right-6 z-30 p-3 sm:p-3.5 rounded-full bg-white/90 hover:bg-white text-slate-800 border border-slate-200/80 backdrop-blur-md transition shadow-xl cursor-pointer hover:scale-110 active:scale-95"
                title="Next (Right Arrow)"
              >
                <ChevronRight className="w-6 h-6 text-slate-800" />
              </button>
            )}
          </div>

          {/* 3. LightGallery Bottom Caption & Filmstrip Area - Soft Frosted Light Container */}
          <footer
            className="w-full bg-white/90 backdrop-blur-md border-t border-slate-200/80 shadow-xl z-30 shrink-0 text-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Caption Info */}
            <div className="px-4 sm:px-6 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/50">
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base font-bold text-slate-900 leading-snug truncate">
                  {selectedItem.title}
                </h2>
                {selectedItem.description && (
                  <p className="text-xs text-slate-600 mt-0.5 line-clamp-1">
                    {selectedItem.description}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-auto">
                {selectedItem.eventDate && (
                  <div className="flex items-center gap-1.5 text-xs text-primary font-semibold">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>
                      {new Date(selectedItem.eventDate).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                )}
                <button
                  type="button"
                  onClick={handleClosePhoto}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold border border-slate-200/80 transition shadow-xs cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-slate-700" />
                  <span>Return to Gallery</span>
                </button>
              </div>
            </div>

            {/* LightGallery Signature Thumbnail Filmstrip */}
            {showThumbnails && shown.length > 1 && (
              <div
                ref={thumbnailStripRef}
                className="p-2 sm:p-3 flex items-center gap-2 overflow-x-auto scrollbar-thin scrollbar-thumb-slate-300 justify-start sm:justify-center bg-slate-50/50"
              >
                {shown.map((thumb) => {
                  const isActive = thumb._id === selectedItem._id;
                  return (
                    <button
                      key={thumb._id}
                      data-thumb-id={thumb._id}
                      type="button"
                      onClick={() => {
                        setSelectedItem(thumb);
                        setZoom(1);
                        if (typeof window !== 'undefined') {
                          window.history.pushState({ galleryModal: true }, '', `/gallery/${thumb._id}`);
                        }
                      }}
                      className={`relative shrink-0 w-14 sm:w-16 h-10 sm:h-12 rounded-lg overflow-hidden transition-all duration-200 cursor-pointer ${
                        isActive
                          ? 'ring-2 ring-primary scale-105 opacity-100 shadow-md'
                          : 'opacity-60 hover:opacity-100 hover:scale-100 ring-1 ring-slate-300'
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={thumb.imageUrl}
                        alt={thumb.title}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </footer>
        </div>
      )}
    </>
  );
}
