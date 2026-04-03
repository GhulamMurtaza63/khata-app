import React from "react";
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/routing';

export default function BottomNavBar() {
  const t = useTranslations('Nav');
  const pathname = usePathname();
  
  const navItems = [
    { icon: "home", label: t('home'), href: "/" },
    { icon: "menu_book", label: t('khata'), href: "/khata" },
    { icon: "inventory_2", label: t('stock'), href: "/stock" },
    { icon: "analytics", label: t('reports'), href: "/reports" },
    { icon: "settings", label: t('settings'), href: "/settings" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 w-full bg-surface-container-lowest flex justify-around items-center px-4 pt-4 pb-6 z-50 rounded-t-3xl shadow-[0_-4px_32px_rgba(0,0,0,0.06)] px-safe">
      {navItems.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            href={item.href}
            key={item.label}
            className={`flex flex-col items-center justify-center p-3 rounded-2xl transition-all duration-200 outline-none
              ${isActive ? "bg-primary/10 text-primary" : "text-on-surface-variant hover:text-primary"}
            `}
          >
            <span
              className={`material-symbols-outlined text-2xl transition-all duration-200 ${isActive ? "font-variation-settings: 'FILL' 1" : ""}`}
              style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}
            >
              {item.icon}
            </span>
            <span className="font-label text-[10px] font-bold uppercase tracking-wider mt-1">
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
