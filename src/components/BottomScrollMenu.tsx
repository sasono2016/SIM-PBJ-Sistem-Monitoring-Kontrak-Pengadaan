import React, { useRef, useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Truck,
  ClipboardList,
  FileText,
  DollarSign,
  CreditCard,
  FileCheck2,
  Users,
  ChevronLeft,
  ChevronRight,
  ArrowUp,
  Sparkles
} from 'lucide-react';

interface BottomScrollMenuProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userCount?: number;
  paketCount?: number;
  terminCount?: number;
  tagihanCount?: number;
}

interface MenuItem {
  id: string;
  numberLabel?: string;
  title: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  activeColor: string;
  badge?: string | number;
}

export const BottomScrollMenu: React.FC<BottomScrollMenuProps> = ({
  activeTab,
  setActiveTab,
  userCount = 0,
  paketCount = 0,
  terminCount = 0,
  tagihanCount = 0
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const menuItems: MenuItem[] = [
    {
      id: 'overview',
      title: 'Dashboard Utama & Ringkasan',
      shortLabel: 'Dashboard',
      icon: LayoutDashboard,
      color: 'text-blue-400',
      activeColor: 'bg-blue-600/25 border-blue-500/50 text-blue-200 ring-1 ring-blue-500/30'
    },
    {
      id: 'tabel1',
      numberLabel: '1',
      title: '1. Pelaksanaan & Delivery',
      shortLabel: '1. Delivery',
      icon: Truck,
      color: 'text-sky-400',
      activeColor: 'bg-sky-600/25 border-sky-500/50 text-sky-200 ring-1 ring-sky-500/30',
      badge: paketCount > 0 ? paketCount : undefined
    },
    {
      id: 'tabel2',
      numberLabel: '2',
      title: '2. Detail Tahapan PBJ (1-8)',
      shortLabel: '2. Tahapan PBJ',
      icon: ClipboardList,
      color: 'text-indigo-400',
      activeColor: 'bg-indigo-600/25 border-indigo-500/50 text-indigo-200 ring-1 ring-indigo-500/30'
    },
    {
      id: 'tabel3',
      numberLabel: '3',
      title: '3. Kegiatan & Issue Log',
      shortLabel: '3. Issue Log',
      icon: FileText,
      color: 'text-cyan-400',
      activeColor: 'bg-cyan-600/25 border-cyan-500/50 text-cyan-200 ring-1 ring-cyan-500/30'
    },
    {
      id: 'tabel4',
      numberLabel: '4',
      title: '4. Cash Flow Bulanan (Jan-Des)',
      shortLabel: '4. Cashflow',
      icon: DollarSign,
      color: 'text-teal-400',
      activeColor: 'bg-teal-600/25 border-teal-500/50 text-teal-200 ring-1 ring-teal-500/30'
    },
    {
      id: 'tabel5',
      numberLabel: '5',
      title: '5. Jadwal Termin Pembayaran',
      shortLabel: '5. Termin',
      icon: CreditCard,
      color: 'text-purple-400',
      activeColor: 'bg-purple-600/25 border-purple-500/50 text-purple-200 ring-1 ring-purple-500/30',
      badge: terminCount > 0 ? terminCount : undefined
    },
    {
      id: 'tagihan',
      numberLabel: '6',
      title: '6. Pembuatan Tagihan (BAP & Resume)',
      shortLabel: '6. Tagihan (BAP)',
      icon: FileCheck2,
      color: 'text-amber-400',
      activeColor: 'bg-amber-600/25 border-amber-500/50 text-amber-200 ring-1 ring-amber-500/30',
      badge: tagihanCount > 0 ? tagihanCount : undefined
    },
    {
      id: 'users',
      numberLabel: '7',
      title: '7. Manajemen Pengguna (MySQL & RBAC)',
      shortLabel: '7. Pengguna',
      icon: Users,
      color: 'text-emerald-400',
      activeColor: 'bg-emerald-600/30 border-emerald-500/60 text-emerald-200 ring-2 ring-emerald-500/40 shadow-lg shadow-emerald-950/50',
      badge: userCount > 0 ? userCount : undefined
    }
  ];

  const checkScroll = () => {
    const el = scrollContainerRef.current;
    if (el) {
      const hasOverflow = el.scrollWidth > el.clientWidth;
      setCanScrollLeft(el.scrollLeft > 10);
      setCanScrollRight(hasOverflow && el.scrollLeft < el.scrollWidth - el.clientWidth - 10);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, []);

  // Monitor window scroll to show "Back to Top"
  useEffect(() => {
    const handleWindowScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleWindowScroll);
    return () => window.removeEventListener('scroll', handleWindowScroll);
  }, []);

  // Scroll active tab into view in the bottom bar
  useEffect(() => {
    const activeBtn = scrollContainerRef.current?.querySelector(`[data-tab-id="${activeTab}"]`) as HTMLElement | null;
    if (activeBtn && scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const btnLeft = activeBtn.offsetLeft;
      const btnRight = btnLeft + activeBtn.offsetWidth;
      const viewLeft = container.scrollLeft;
      const viewRight = viewLeft + container.clientWidth;

      if (btnLeft < viewLeft || btnRight > viewRight) {
        activeBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }
    setTimeout(checkScroll, 100);
  }, [activeTab]);

  const scroll = (direction: 'left' | 'right') => {
    const el = scrollContainerRef.current;
    if (el) {
      const scrollAmount = 260;
      el.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
      setTimeout(checkScroll, 300);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <aside 
      aria-label="Navigasi Menu Cepat Bawah"
      className="fixed bottom-0 left-0 right-0 z-30 bg-slate-900/95 backdrop-blur-md border-t border-slate-700/80 shadow-[0_-8px_30px_rgba(0,0,0,0.5)]"
    >
      <div className="max-w-7xl mx-auto px-2 sm:px-4 py-2">
        <div className="flex items-center gap-2 relative">
          
          {/* Scroll Left Button */}
          <button
            onClick={() => scroll('left')}
            className={`p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 shadow-sm shrink-0 transition-opacity ${
              canScrollLeft ? 'opacity-100' : 'opacity-30 cursor-not-allowed'
            }`}
            title="Gulir menu ke kiri"
            disabled={!canScrollLeft}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Horizontally scrollable tabs list */}
          <div
            ref={scrollContainerRef}
            onScroll={checkScroll}
            className="flex-1 flex items-center gap-1.5 sm:gap-2 overflow-x-auto py-1 scroll-smooth scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-900/50"
            style={{ scrollbarWidth: 'thin' }}
          >
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              const isMenu7 = item.id === 'users';

              return (
                <button
                  key={item.id}
                  data-tab-id={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                  }}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer shrink-0 border ${
                    isActive
                      ? item.activeColor
                      : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white border-slate-700/70 hover:border-slate-600'
                  } ${isMenu7 && !isActive ? 'ring-1 ring-emerald-500/30 border-emerald-700/40' : ''}`}
                  title={`${item.title} - Klik untuk membuka`}
                >
                  <div className={`p-1 rounded-lg ${isActive ? 'bg-white/10' : 'bg-slate-700/50'} ${item.color}`}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  
                  <div className="flex flex-col text-left">
                    <span className="leading-tight flex items-center gap-1.5">
                      {item.title}
                      {isMenu7 && (
                        <span className="text-[9px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded border border-emerald-500/40">
                          Menu 7
                        </span>
                      )}
                    </span>
                  </div>

                  {item.badge !== undefined && (
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                      isActive 
                        ? 'bg-white/20 text-white' 
                        : isMenu7 
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : 'bg-slate-700 text-slate-300'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Scroll Right Button */}
          <button
            onClick={() => scroll('right')}
            className={`p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 shadow-sm shrink-0 transition-opacity ${
              canScrollRight ? 'opacity-100' : 'opacity-30 cursor-not-allowed'
            }`}
            title="Gulir menu ke kanan (Menu 7 ada di sebelah kanan)"
            disabled={!canScrollRight}
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* Quick jump to Menu 7 shortcut button if not visible or quick click */}
          <button
            onClick={() => {
              setActiveTab('users');
              const el = scrollContainerRef.current;
              if (el) el.scrollTo({ left: el.scrollWidth, behavior: 'smooth' });
            }}
            className={`hidden lg:flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer border ${
              activeTab === 'users'
                ? 'bg-emerald-600 text-white border-emerald-400 shadow-lg shadow-emerald-600/30'
                : 'bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border-emerald-700/60 hover:border-emerald-500'
            }`}
            title="Langsung Buka Menu 7: Manajemen Pengguna & Log Aktivitas"
          >
            <Users className="w-3.5 h-3.5 text-emerald-400" />
            <span>Ke Menu 7</span>
          </button>

          {/* Back to Top Floating Button */}
          {showScrollTop && (
            <button
              onClick={scrollToTop}
              className="p-1.5 rounded-lg bg-blue-600/80 hover:bg-blue-600 text-white border border-blue-400/40 shadow-md shrink-0 transition-all cursor-pointer"
              title="Kembali ke atas halaman"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          )}

        </div>
      </div>
    </aside>
  );
};
