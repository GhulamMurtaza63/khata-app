import React from "react";
import { useLocale } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/routing';

export default function TopAppBar() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const toggleLocale = () => {
    const nextLocale = locale === 'en' ? 'ur-roman' : 'en';
    router.replace(pathname, { locale: nextLocale });
  };

  return (
    <header className="fixed top-0 w-full z-50 glass-nav border-b border-surface-container-low">
      <div className="flex justify-between items-center px-6 py-4 w-full h-16">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-primary-container overflow-hidden ring-2 ring-primary/10">
            <img
              src="https://images.unsplash.com/photo-1599305445671-ac291c9509df?q=80&w=2070&auto=format&fit=crop"
              alt="Shopkeeper Profile"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-col">
            <h1 className="font-headline text-lg font-bold leading-tight">
              Murtaza Bhai
            </h1>
            <button 
              onClick={toggleLocale}
              className="flex items-center gap-1 group active:scale-95 transition-transform"
            >
              <span className="font-label text-[9px] text-on-surface-variant uppercase tracking-widest font-bold group-hover:text-primary transition-colors">
                {locale === 'en' ? 'Digital Shopkeeper' : 'Digital Dukandar'}
              </span>
              <div className="flex items-center bg-surface-container rounded-full px-1.5 py-0.5 ml-1">
                <span className={`text-[8px] font-black uppercase tracking-tighter ${locale === 'en' ? 'text-primary' : 'text-on-surface-variant/40'}`}>EN</span>
                <span className="text-[8px] mx-0.5 text-on-surface-variant/20">|</span>
                <span className={`text-[8px] font-black uppercase tracking-tighter ${locale === 'ur-roman' ? 'text-primary' : 'text-on-surface-variant/40'}`}>UR</span>
              </div>
            </button>
          </div>
        </div>
        <button className="relative w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container transition-colors active:scale-95 duration-150">
          <span className="material-symbols-outlined text-primary">notifications</span>
          <span className="absolute top-2 right-2 w-2 h-2 bg-tertiary rounded-full border-2 border-surface"></span>
        </button>
      </div>
    </header>
  );
}
