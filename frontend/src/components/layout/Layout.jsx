import React from 'react';
import Sidebar from './Sidebar';
import BottomNav from './BottomNav';
import Header from './Header';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-[#F4F4EE] text-[#111311] overflow-x-hidden">
      {/* Desktop sidebar */}
      <Sidebar />

      {/* Mobile header */}
      <Header />

      {/* Main content */}
      <main className="lg:ml-64 min-h-screen pb-28 lg:pb-10 w-full lg:w-auto min-w-0">
        <div className="mx-auto w-full max-w-[1160px] px-4 pt-3 lg:px-8 lg:pt-6 min-w-0">
          {children}
        </div>
      </main>

      {/* Mobile bottom pill nav */}
      <BottomNav />
    </div>
  );
}
