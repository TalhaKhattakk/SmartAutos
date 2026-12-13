import React from 'react';
import { Link } from 'react-router-dom';

const LINKS = [
  { label: 'About', to: '/about' },
  { label: 'Help', to: '/help' },
  { label: 'Car Problem Advisor', to: '/advisor' },
  { label: 'Privacy', to: '/privacy' },
  { label: 'Terms', to: '/terms' },
];

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[#DCE5EE] bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm text-[#64748B] sm:px-6">
        <p>
          <span className="font-bold text-[#243447]">SmartAutos</span> · Car spare parts in Pakistan
        </p>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
          {LINKS.map((link) => (
            <Link key={link.to} to={link.to} className="hover:text-[#28566A]">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
