import React from 'react';
import Sidebar from './Sidebar';
import BottomNav from './BottomNav';
import Header from './Header';
import GradientBars from '../ui/gradient-bars-background';
import IncomingCallBanner from '../chat/IncomingCallBanner';

export default function Layout({ children }) {
  return (
    <div className="relative min-h-screen bg-[#F4F4EE] text-[#111311] overflow-x-clip">
      {/* Bottom-to-above-mid animated Lemon Green gradient bars behind all content */}
      <GradientBars
        numBars={15}
        gradientFrom="rgba(219, 250, 82, 0.92)"
        gradientTo="transparent"
        animationDuration={2.4}
        className="fixed bottom-0 inset-x-0 h-[58vh] z-0"
      />

      {/* Incoming Video Meet Request Banner */}
      <IncomingCallBanner />

      {/* Desktop sidebar */}
      <Sidebar />

      {/* Mobile header */}
      <Header />

      {/* Main content */}
      <main className="relative z-10 lg:ml-64 min-h-screen pt-[68px] pb-28 lg:pt-0 lg:pb-10 w-full lg:w-auto min-w-0">
        <div className="mx-auto w-full max-w-[1160px] px-4 pt-2 lg:px-8 lg:pt-6 min-w-0">
          {children}
        </div>
      </main>

      {/* Mobile bottom pill nav */}
      <BottomNav />
    </div>
  );
}
