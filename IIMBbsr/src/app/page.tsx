import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import Footer from '@/components/Footer';
import JsonLd from '@/components/JsonLd';
import { getOrganizationSchema, getWebSiteSchema } from '@/lib/seo';
import { committeeMembers } from '@/data/siteData';
import { AWARDEES_DATA } from '@/data/awardsData';
import { chapterActivities } from '@/data/chapterActivities';
import { photos, type Photo } from '@/data/photos';
import HeroCarousel from '@/components/HeroCarousel';

export const metadata: Metadata = {
  title: 'The Indian Institute of Metals • Bhubaneswar Chapter',
  description:
    'Bhubaneswar Chapter of The Indian Institute of Metals, with its secretariat at CSIR-IMMT. Lectures, conferences, quizzes, awards and student chapters for metallurgists in and around Bhubaneswar.',
  alternates: {
    canonical: '/',
  },
};

const OFFICE_BEARER_ROLES = ['Chairman', 'Vice-Chairman', 'Secretary', 'Treasurer'];
const officeBearers = committeeMembers.filter((m) => OFFICE_BEARER_ROLES.includes(m.role));

const recentActivities = [...chapterActivities].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

const latestAwardYear = Math.max(...AWARDEES_DATA.map((a) => a.year));
const latestAwards = AWARDEES_DATA.filter((a) => a.year === latestAwardYear);

const WHAT_WE_DO = [
  {
    title: 'Meetings and lectures',
    text: 'Technical talks, the Annual General Body Meeting, and visits by office bearers of IIM headquarters.',
  },
  {
    title: 'Conferences and courses',
    text: 'Run jointly with CSIR-IMMT, such as RAISE-2023 on iron and steel and the FAME-2022 refresher course in mineral engineering.',
  },
  {
    title: 'Quizzes for students',
    text: 'The IIM Metal Quiz for Classes XI and XII, and the Brahm Prakash Memorial Quiz.',
  },
  {
    title: 'Student chapters',
    text: 'Support for IIM student affiliate chapters in the region, starting with IIT Bhubaneswar in 2026.',
  },
];

function initials(name: string) {
  const words = name
    .replace(/^(Dr\.|Prof\.|Shri|Smt\.)\s*/i, '')
    .split(/[\s.]+/)
    .filter(Boolean);
  return (words[0][0] + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase();
}

function Credit({ photo, className = '' }: { photo: Photo; className?: string }) {
  return (
    <span className={className}>
      {photo.caption}.
      <a href={photo.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
        {photo.author}
      </a>
      ,{' '}
      {photo.licenseUrl ? (
        <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
          {photo.license}
        </a>
      ) : (
        photo.license
      )}
    </span>
  );
}

function SectionTitle({ eyebrow, children }: { eyebrow: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-primary">
        <span aria-hidden className="h-px w-8 bg-primary/60" />
        {eyebrow}
      </p>
      <h2 className="mt-3 font-headline-md text-[32px] sm:text-[38px] leading-[1.15] font-semibold text-slate-900">
        {children}
      </h2>
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      <JsonLd data={getOrganizationSchema()} />
      <JsonLd data={getWebSiteSchema()} />

      <main className="w-full pt-24 sm:pt-28 bg-[#fbfaf7] min-h-screen text-slate-800">
        {/* Dynamic Auto-Adjusted Hero Carousel */}
        <HeroCarousel />

        {/* Office bearers */}
        <section className="border-b border-stone-200 bg-white">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionTitle eyebrow="Executive committee">Office bearers</SectionTitle>
              <Link href="/committee" className="text-sm font-semibold text-primary hover:underline">
                Full committee
              </Link>
            </div>

            <ul className="mt-10 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
              {officeBearers.map((m) => (
                <li key={m.name}>
                  <div className="relative aspect-square sm:aspect-[4/5] overflow-hidden rounded-md bg-stone-100">
                    {m.image ? (
                      <Image
                        src={m.image}
                        alt={m.name}
                        fill
                        sizes="(min-width: 1024px) 200px, 45vw"
                        className="object-cover object-top"
                      />
                    ) : (
                      <span
                        aria-hidden
                        className="absolute inset-0 flex items-center justify-center font-display-lg text-[40px] text-stone-400"
                      >
                        {initials(m.name)}
                      </span>
                    )}
                  </div>
                  <p className="mt-3 text-[15px] font-semibold leading-snug text-slate-900">{m.name}</p>
                  <p className="mt-0.5 text-[13px] text-primary font-semibold">{m.role}</p>
                  {m.institution && <p className="text-[13px] text-slate-500">{m.institution}</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Recent activity */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionTitle eyebrow="From the chapter">Recent activity</SectionTitle>
            <p className="mt-4 text-[15px] leading-relaxed text-slate-600">
              Meetings, quizzes and conferences held by the chapter, many of them jointly with CSIR-IMMT.
            </p>
            <Link
              href="/events"
              className="mt-6 inline-flex items-center rounded-md border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 hover:border-slate-500 transition-colors"
            >
              All events
            </Link>
          </div>

          <ol className="lg:col-span-8 border-t border-stone-300">
            {recentActivities.map((a) => (
              <li
                key={a.date + a.title}
                className="grid gap-1 border-b border-stone-200 py-6 sm:grid-cols-[140px_1fr] sm:gap-8"
              >
                <time dateTime={a.date} className="pt-0.5 text-sm font-semibold tabular-nums text-primary">
                  {a.dateLabel}
                </time>
                <div>
                  <h3 className="text-[18px] font-semibold text-slate-900">{a.title}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-slate-600">{a.detail}</p>
                  {a.venue && <p className="mt-1.5 text-[13px] text-slate-500">{a.venue}</p>}
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Region */}
        <section className="bg-[#efe9df] overflow-hidden">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <SectionTitle eyebrow="The region">In Odisha&apos;s mineral belt</SectionTitle>
              <div className="mt-5 space-y-4 text-[16px] leading-relaxed text-slate-700">
                <p>
                  Odisha mines most of India&apos;s chromite and much of its iron ore and bauxite, and has steel,
                  aluminium and ferro-alloy plants across the state.
                </p>
                <p>
                  Chapter members work across this chain, from ore beneficiation and extraction research at CSIR-IMMT
                  to teaching at IIT Bhubaneswar and operations at NALCO and the region&apos;s plants.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-5 gap-4">
              <figure className="col-span-5">
                <div className="relative aspect-[3/2] overflow-hidden rounded-md">
                  <Image
                    src={photos.rourkelaSms.src}
                    alt={photos.rourkelaSms.alt}
                    fill
                    sizes="(min-width: 1024px) 640px, 100vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="mt-2 max-w-[38%] text-[12px] leading-snug text-slate-500">
                  <Credit photo={photos.rourkelaSms} />
                </figcaption>
              </figure>
              <figure className="col-span-3 col-start-3 -mt-24 sm:-mt-32 relative">
                <div className="relative aspect-[4/3] overflow-hidden rounded-md ring-8 ring-[#efe9df]">
                  <Image
                    src={photos.oreWashing.src}
                    alt={photos.oreWashing.alt}
                    fill
                    sizes="(min-width: 1024px) 380px, 60vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="mt-2 text-[12px] text-slate-500">
                  <Credit photo={photos.oreWashing} />
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* What we do + awards */}
        <section className="bg-white border-b border-stone-200">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionTitle eyebrow="Programmes">What the chapter does</SectionTitle>
              <dl className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
                {WHAT_WE_DO.map((item, i) => (
                  <div key={item.title} className="border-t border-stone-300 pt-4">
                    <dt className="flex items-baseline gap-3 text-[16px] font-semibold text-slate-900">
                      <span className="font-display-lg text-[22px] text-primary/70 tabular-nums">0{i + 1}</span>
                      {item.title}
                    </dt>
                    <dd className="mt-2 text-[15px] leading-relaxed text-slate-600">{item.text}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-lg bg-[#fbfaf7] border border-stone-200 p-6 sm:p-8">
                <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-primary">Chapter awards</p>
                <h2 className="mt-2 font-headline-md text-[30px] font-semibold text-slate-900">
                  Awardees {latestAwardYear}
                </h2>
                <ul className="mt-6 divide-y divide-stone-200 border-y border-stone-200">
                  {latestAwards.map((a) => (
                    <li key={a.id} className="py-4">
                      <p className="text-[15px] font-semibold text-slate-900">{a.recipientName}</p>
                      <p className="mt-0.5 text-[13px] text-slate-500">
                        {a.awardName} · {a.recipientOrganisation}
                      </p>
                    </li>
                  ))}
                </ul>
                <Link href="/awards" className="mt-5 inline-block text-sm font-semibold text-primary hover:underline">
                  Past recipients
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Membership */}
        <section className="relative isolate overflow-hidden bg-[#1c1916] text-white">
          <Image
            src={photos.pearlite.src}
            alt=""
            fill
            sizes="100vw"
            className="-z-10 object-cover opacity-[0.14] mix-blend-screen"
          />
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#f4be55]">
                <span aria-hidden className="h-px w-8 bg-[#f4be55]/70" />
                Membership
              </p>
              <h2 className="mt-3 font-headline-md text-[34px] sm:text-[42px] leading-[1.12] font-semibold">
                Join The Indian Institute of Metals
              </h2>
              <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-stone-300">
                Students, working professionals and organisations in metallurgy, materials and mineral engineering
                can apply. Members in and around Bhubaneswar belong to this chapter and are invited to its meetings and
                programmes.
              </p>
            </div>
            <div className="lg:col-span-5 flex flex-wrap gap-3 lg:justify-end">
              <a
                href="https://iim-india.net"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-md bg-[#c9661f] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#b2571a] transition-colors"
              >
                How to join
              </a>
              <Link
                href="/contact"
                className="inline-flex items-center rounded-md border border-white/30 px-6 py-3.5 text-sm font-semibold text-white hover:border-white/70 hover:bg-white/5 transition-colors"
              >
                Contact the secretary
              </Link>
            </div>
          </div>
          <p className="absolute bottom-3 right-4 text-[11px] text-white/45">
            <Credit photo={photos.pearlite} />
          </p>
        </section>
      </main>

      <Footer />
    </>
  );
}
