import React from 'react';
import Link from 'next/link';
import { Phone, Mail } from 'lucide-react';
import SocialLinksBar from '@/components/SocialLinks';

const LINKS: Array<{ href: string; label: string; external?: boolean }> = [
  { href: '/about', label: 'About' },
  { href: '/committee', label: 'Committee' },
  { href: '/events', label: 'Events' },
  { href: '/news', label: 'News and circulars' },
  { href: '/awards', label: 'Awards' },
  { href: '/student-chapters', label: 'Student chapters' },
  { href: '/gallery', label: 'Photographs' },
  { href: '/members', label: 'Members' },
  { href: 'https://iim-india.net', label: 'Membership', external: true },
  { href: '/contact', label: 'Contact' },
];

export default function Footer() {
  return (
    <footer className="w-full bg-[#1f2329] text-stone-300">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-14 pb-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt="The Indian Institute of Metals"
              className="h-11 w-auto rounded bg-white p-1"
              src="/assets/images/logo1.svg"
            />
            <p className="mt-4 text-[14px] leading-relaxed text-stone-400">
              The Indian Institute of Metals
              <br />
              Bhubaneswar Chapter
            </p>
          </div>

          <nav aria-label="Footer" className="md:col-span-4">
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-[14px]">
              {LINKS.map((l) => (
                <li key={l.href}>
                  {l.external ? (
                    <a
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white"
                    >
                      {l.label}
                    </a>
                  ) : (
                    <Link href={l.href} className="hover:text-white">
                      {l.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <address className="md:col-span-4 not-italic text-[14px] leading-relaxed">
            <p className="text-white font-semibold">Hony. Secretary</p>
            <p className="text-stone-400">
              The Indian Institute of Metals, Bhubaneswar Chapter
              <br />
              Old HEM Building, CSIR – Institute of Minerals and Materials Technology
              <br />
              Bhubaneswar 751013, Odisha
            </p>
            <div className="mt-4 space-y-2.5">
              <a
                href="tel:+918847834015"
                className="inline-flex items-center gap-2 text-stone-300 hover:text-white transition-colors"
              >
                <Phone className="w-4 h-4 text-[#f4be55] shrink-0" />
                <span>+91 88478 34015</span>
              </a>

              <a
                href="mailto:iimbhubaneswarchapter@gmail.com"
                className="flex items-start gap-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 px-3.5 py-2.5 transition-colors group"
              >
                <Mail className="w-4 h-4 text-[#f4be55] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                    Contact at IIMBbsr
                  </span>
                  <span className="block text-[13px] font-medium text-white group-hover:text-[#f4be55] transition-colors break-words">
                    iimbhubaneswarchapter@gmail.com
                  </span>
                </div>
              </a>
            </div>
          </address>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-[13px] text-stone-400 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} The Indian Institute of Metals, Bhubaneswar Chapter</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/privacy" className="hover:text-white">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms
            </Link>
            <a href="https://iim-india.net" target="_blank" rel="noopener noreferrer" className="hover:text-white">
              IIM headquarters
            </a>
            <SocialLinksBar className="scale-90" />
          </div>
        </div>
      </div>
    </footer>
  );
}
