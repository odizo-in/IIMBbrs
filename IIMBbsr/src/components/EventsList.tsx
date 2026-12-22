'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Calendar,
  Clock,
  MapPin,
  Search,
  ArrowRight,
  ExternalLink,
  Sparkles,
  UserCheck,
  FileText,
  ChevronRight,
} from 'lucide-react';

export interface EventSpeaker {
  name: string;
  designation?: string;
  topic?: string;
  image?: string;
}

export interface EventItemData {
  _id: string;
  title: string;
  eventType: string;
  eventDate: string;
  time?: string;
  venue: string;
  description: string;
  bannerImage?: string;
  registrationUrl?: string;
  status: 'Upcoming' | 'Ongoing' | 'Completed' | 'Cancelled' | string;
  isFeatured?: boolean;
  speakers?: EventSpeaker[];
  brochurePdfUrl?: string;
}

function formatDateParts(iso: string) {
  const d = new Date(iso);
  const day = d.getDate();
  const month = d.toLocaleDateString('en-GB', { month: 'short' }).toUpperCase();
  const year = d.getFullYear();
  const fullDate = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  return { day, month, year, fullDate };
}

export default function EventsList() {
  const [events, setEvents] = useState<EventItemData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'upcoming' | 'workshops' | 'lectures' | 'past'>('all');

  useEffect(() => {
    fetch('/api/events')
      .then((r) => r.json())
      .then((json) => {
        if (json.success && Array.isArray(json.data)) {
          setEvents(json.data);
        }
      })
      .catch((err) => console.error('Failed to load events:', err))
      .finally(() => setLoading(false));
  }, []);

  // Filtered and sorted events
  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      // Search query
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase().trim();
        const matchTitle = ev.title.toLowerCase().includes(q);
        const matchVenue = (ev.venue || '').toLowerCase().includes(q);
        const matchType = (ev.eventType || '').toLowerCase().includes(q);
        const matchDesc = (ev.description || '').toLowerCase().includes(q);
        if (!matchTitle && !matchVenue && !matchType && !matchDesc) return false;
      }

      // Filter tabs
      const isUp = ev.status === 'Upcoming' || ev.status === 'Ongoing';
      if (selectedFilter === 'upcoming') return isUp;
      if (selectedFilter === 'past') return !isUp;
      if (selectedFilter === 'workshops') {
        const t = (ev.eventType || '').toLowerCase();
        return t.includes('workshop') || t.includes('conclave') || t.includes('symposium');
      }
      if (selectedFilter === 'lectures') {
        const t = (ev.eventType || '').toLowerCase();
        return t.includes('lecture') || t.includes('colloquium') || t.includes('meeting');
      }

      return true;
    });
  }, [events, searchQuery, selectedFilter]);

  // Featured flagship upcoming event (if any exists)
  const featuredEvent = useMemo(() => {
    return events.find((e) => (e.status === 'Upcoming' || e.status === 'Ongoing') && (e.isFeatured || Boolean(e.bannerImage)));
  }, [events]);

  const upcomingCount = useMemo(() => events.filter((e) => e.status === 'Upcoming' || e.status === 'Ongoing').length, [events]);
  const pastCount = useMemo(() => events.filter((e) => e.status !== 'Upcoming' && e.status !== 'Ongoing').length, [events]);

  return (
    <div className="w-full flex flex-col min-h-screen">
      {/* ================= EDITORIAL MASTHEAD ================= */}
      <section className="w-full bg-white border-b border-slate-200/80 py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb Navigation */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4"
          >
            <Link href="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <span className="text-slate-300">/</span>
            <span className="text-primary">Events</span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <span className="inline-block px-3 py-1 rounded-full bg-blue-50 text-blue-900 border border-blue-200 text-xs font-semibold uppercase tracking-wider mb-3">
                Flagship Symposia &amp; Conferences • 2026
              </span>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight">
                Events, Conferences &amp; Symposia
              </h1>
              <p className="text-sm sm:text-base text-slate-600 mt-2.5 leading-relaxed">
                National technical conventions, memorial lectures, industry colloquiums, and metallurgical competitions hosted by the IIM Bhubaneswar Chapter at CSIR-IMMT.
              </p>
            </div>

            {/* Live Calendar Badge */}
            <div className="flex items-center gap-2.5 p-2.5 bg-slate-100 rounded-xl text-xs font-semibold text-slate-700 self-start lg:self-end border border-slate-200">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>{upcomingCount} Upcoming Initiatives Scheduled</span>
            </div>
          </div>
        </div>
      </section>

      {/* ================= MAIN CONTENT BODY ================= */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        {/* ================= FEATURED HERO SPOTLIGHT ================= */}
        {featuredEvent && selectedFilter === 'all' && !searchQuery && (
          <section className="w-full">
            <div className="relative overflow-hidden rounded-3xl bg-slate-950 text-white shadow-xl border border-slate-800 group">
              <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[380px] lg:min-h-[420px]">
                {/* Hero Banner Visual */}
                <div className="lg:col-span-7 relative h-64 sm:h-80 lg:h-full bg-slate-900 overflow-hidden">
                  {featuredEvent.bannerImage ? (
                    <Image
                      src={featuredEvent.bannerImage}
                      alt={featuredEvent.title}
                      fill
                      unoptimized
                      priority
                      className="object-cover object-center group-hover:scale-105 transition-transform duration-700 opacity-90"
                      sizes="(max-width: 1024px) 100vw, 60vw"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 flex items-center justify-center">
                      <Calendar className="w-20 h-20 text-white/10" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-slate-950/30 lg:to-slate-950" />
                  
                  {/* Floating Date Chip on Banner */}
                  <div className="absolute top-4 left-4 flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-amber-300 border border-white/10 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      <span>Featured Event</span>
                    </span>
                  </div>
                </div>

                {/* Hero Event Details */}
                <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6 z-10 bg-slate-950">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-primary/20 text-blue-300 text-xs font-bold uppercase tracking-wider border border-primary/30">
                        {featuredEvent.eventType || 'Technical Symposium'}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase tracking-wider border border-emerald-500/30 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        <span>{featuredEvent.status}</span>
                      </span>
                    </div>

                    <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white leading-tight tracking-tight group-hover:text-blue-300 transition-colors">
                      {featuredEvent.title}
                    </h2>

                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-3">
                      {featuredEvent.description}
                    </p>

                    {/* Metadata Strip */}
                    <div className="pt-2 space-y-2 text-xs text-slate-300">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-amber-400 shrink-0" />
                        <span className="font-semibold text-white">
                          {formatDateParts(featuredEvent.eventDate).fullDate}
                          {featuredEvent.time ? ` • ${featuredEvent.time}` : ''}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
                        <span className="truncate">{featuredEvent.venue || 'CSIR-IMMT Bhubaneswar'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-800">
                    <Link
                      href={`/events/${featuredEvent._id}`}
                      className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-white text-xs sm:text-sm font-bold transition shadow-md flex items-center gap-2 cursor-pointer"
                    >
                      <span>View Event Dossier</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    {featuredEvent.registrationUrl && featuredEvent.status === 'Upcoming' && (
                      <a
                        href={featuredEvent.registrationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs sm:text-sm font-semibold transition flex items-center gap-1.5"
                      >
                        <span>Register Now</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ================= FILTER & SEARCH TOOLBAR ================= */}
        <section className="w-full bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Segmented Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none text-nowrap p-1 bg-slate-100/80 rounded-xl border border-slate-200/50">
            {[
              { id: 'all', label: `All Events (${events.length})` },
              { id: 'upcoming', label: `Upcoming (${upcomingCount})` },
              { id: 'workshops', label: 'Workshops & Symposia' },
              { id: 'lectures', label: 'Lectures & Meetings' },
              { id: 'past', label: `Archive (${pastCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedFilter(tab.id as typeof selectedFilter)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  selectedFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Input & Live Count */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search event title, venue, or theme..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200/80 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-slate-50/60 focus:bg-white transition"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 cursor-pointer p-1"
                  title="Clear search"
                >
                  ✕
                </button>
              )}
            </div>

            <span className="text-xs font-mono font-bold text-slate-700 px-3 py-2 rounded-xl bg-slate-100 border border-slate-200/70 shrink-0">
              {filteredEvents.length} Events
            </span>
          </div>
        </section>

        {/* ================= EVENTS GRID ================= */}
        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center text-slate-400 gap-3">
            <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
            <p className="text-sm font-medium">Loading chapter events &amp; conferences...</p>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="py-20 text-center bg-white rounded-3xl border border-dashed border-slate-300 p-8 flex flex-col items-center justify-center">
            <UserCheck className="w-12 h-12 text-slate-300 mb-3" />
            <h3 className="text-base font-bold text-slate-800">
              {events.length === 0 ? 'No Events Published Yet' : 'No Events Found'}
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm">
              {events.length === 0
                ? 'No events have been added by the Chapter Secretariat yet. New events will appear here once published from the Admin console.'
                : searchQuery
                ? `No event matching "${searchQuery}". Try different keywords.`
                : 'No event records match the selected category filter.'}
            </p>
            {events.length > 0 && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedFilter('all');
                }}
                className="mt-4 px-4 py-2 bg-primary text-white rounded-xl text-xs font-semibold hover:bg-primary-container transition cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {filteredEvents.map((ev) => {
              const dateParts = formatDateParts(ev.eventDate);
              const isUpcoming = ev.status === 'Upcoming' || ev.status === 'Ongoing';
              const banner = ev.bannerImage?.trim() || '';

              return (
                <article
                  key={ev._id}
                  className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.04)] hover:shadow-[0_16px_36px_rgba(15,23,42,0.09)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden group"
                >
                  {/* Banner Image Frame with Badges */}
                  <div className="relative aspect-video w-full overflow-hidden bg-slate-900 shrink-0">
                    {banner ? (
                      <Image
                        src={banner}
                        alt={ev.title}
                        fill
                        unoptimized
                        className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 flex items-center justify-center">
                        <Calendar className="w-12 h-12 text-white/15" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-black/30" />

                    {/* Top Badges Overlay */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-900/85 text-white backdrop-blur-md border border-white/10 shadow-xs">
                        {ev.eventType || 'Symposium'}
                      </span>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-xs ${
                          isUpcoming
                            ? 'bg-emerald-500 text-white'
                            : 'bg-slate-800/90 text-slate-300 backdrop-blur-md'
                        }`}
                      >
                        {ev.status}
                      </span>
                    </div>

                    {/* Floating Date Card Overlay (Bottom Left) */}
                    <div className="absolute bottom-3 left-3 flex items-center gap-2 p-1.5 px-2.5 rounded-xl bg-white/95 backdrop-blur-md shadow-md text-slate-900 border border-white/40">
                      <div className="flex flex-col items-center leading-none">
                        <span className="text-base font-black tracking-tight text-primary">{dateParts.day}</span>
                        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">{dateParts.month}</span>
                      </div>
                      <div className="h-6 w-px bg-slate-200 mx-0.5" />
                      <span className="text-[11px] font-bold text-slate-700">{dateParts.year}</span>
                    </div>
                  </div>

                  {/* Card Content Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-primary transition-colors leading-snug line-clamp-2">
                        <Link href={`/events/${ev._id}`} className="hover:underline">
                          {ev.title}
                        </Link>
                      </h3>

                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {ev.description}
                      </p>

                      {/* Location & Time Chips */}
                      <div className="pt-2 space-y-1.5 text-xs text-slate-500">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{ev.venue || 'CSIR-IMMT Bhubaneswar'}</span>
                        </div>
                        {ev.time && (
                          <div className="flex items-center gap-2">
                            <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{ev.time}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Card Actions Footer */}
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <Link
                        href={`/events/${ev._id}`}
                        className="text-xs font-bold text-primary hover:text-primary-container flex items-center gap-1 group/btn"
                      >
                        <span>Event Details</span>
                        <ChevronRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
                      </Link>

                      <div className="flex items-center gap-2">
                        {ev.registrationUrl && isUpcoming && (
                          <a
                            href={ev.registrationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-bold hover:bg-primary-container transition shadow-2xs flex items-center gap-1"
                          >
                            <span>Register</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        {ev.brochurePdfUrl && (
                          <a
                            href={ev.brochurePdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-primary hover:bg-slate-100 transition"
                            title="Download PDF Brochure"
                          >
                            <FileText className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
