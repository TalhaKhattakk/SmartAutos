import React from 'react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { CompareTray } from '../components/CompareTray';
import { useApp } from '../hooks/useApp';
import { Link } from 'react-router-dom';

export function PublicLayout({ children }) {
  const { sessionExpiredBanner, setSessionExpiredBanner } = useApp();

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F3]">
      <Navbar />
      {sessionExpiredBanner && (
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs font-medium text-amber-900">
          Your session expired.{' '}
          <Link to="/login" onClick={() => setSessionExpiredBanner(false)} className="font-bold underline">
            Sign in again
          </Link>{' '}
          to continue protected actions.
        </div>
      )}
      <main className="flex-1">{children}</main>
      <CompareTray />
      <Footer />
    </div>
  );
}
