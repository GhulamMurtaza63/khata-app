"use client";

import React from "react";
import { useTranslations, useLocale } from 'next-intl';
import TopAppBar from "@/components/TopAppBar";
import BottomNavBar from "@/components/BottomNavBar";
import { useRouter, usePathname } from '@/i18n/routing';

export default function SettingsPage() {
  const tNav = useTranslations('Nav');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const toggleLanguage = () => {
    const nextLocale = locale === 'en' ? 'ur-roman' : 'en';
    router.replace(pathname, { locale: nextLocale });
  };

  const handleClearData = () => {
    if (confirm("Are you sure you want to clear all app data? This cannot be undone.")) {
      localStorage.removeItem('khata_transactions');
      localStorage.removeItem('khata_inventory');
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen bg-background pb-36">
      <TopAppBar />
      <main className="pt-24 px-6 space-y-8 max-w-md mx-auto">
        <h2 className="font-headline font-extrabold text-2xl text-primary tracking-tight">
          {tNav('settings')}
        </h2>

        {/* Profile Settings */}
        <section className="bg-surface-container-lowest p-6 rounded-3xl shadow-[0_4px_16px_rgba(0,0,0,0.04)] border border-surface-container-lowest space-y-4">
          <h3 className="font-label text-[10px] text-on-surface-variant uppercase tracking-widest font-bold">Profile Settings</h3>
          
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary-container overflow-hidden ring-4 ring-primary/10">
              <img
                src="https://images.unsplash.com/photo-1599305445671-ac291c9509df?q=80&w=2070&auto=format&fit=crop"
                alt="Profile"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-headline font-bold text-lg text-on-surface">Murtaza Bhai</span>
              <span className="font-body text-sm text-on-surface-variant">General Store</span>
              <button className="text-secondary font-label text-xs uppercase font-extrabold tracking-widest mt-1 text-left">
                Edit Profile
              </button>
            </div>
          </div>
        </section>

        {/* App Settings */}
        <section className="bg-surface-container-lowest rounded-3xl shadow-[0_4px_16px_rgba(0,0,0,0.04)] border border-surface-container-lowest overflow-hidden">
          <div className="p-4 px-6 border-b border-surface-container">
            <h3 className="font-label text-[10px] text-on-surface-variant uppercase tracking-widest font-bold">App Preferences</h3>
          </div>
          
          <div className="p-2 space-y-1">
            <button 
              onClick={toggleLanguage}
              className="w-full flex items-center justify-between p-4 rounded-2xl hover:bg-surface-container-low transition-colors active:scale-[0.98]"
            >
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-primary bg-primary/10 p-2 rounded-xl">translate</span>
                <span className="font-headline font-bold text-on-surface text-base">Language</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-body text-sm font-bold text-secondary">
                  {locale === 'en' ? 'English' : 'Roman Urdu'}
                </span>
                <span className="material-symbols-outlined text-on-surface-variant">chevron_right</span>
              </div>
            </button>
            
            <button className="w-full flex items-center justify-between p-4 rounded-2xl hover:bg-surface-container-low transition-colors active:scale-[0.98]">
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-primary bg-primary/10 p-2 rounded-xl">dark_mode</span>
                <span className="font-headline font-bold text-on-surface text-base">Dark Mode</span>
              </div>
              <div className="w-10 h-6 bg-surface-container-high rounded-full relative">
                <div className="absolute left-1 top-1 w-4 h-4 bg-on-surface-variant rounded-full"></div>
              </div>
            </button>
          </div>
        </section>

        {/* Data & Backup */}
        <section className="bg-surface-container-lowest rounded-3xl shadow-[0_4px_16px_rgba(0,0,0,0.04)] border border-surface-container-lowest overflow-hidden">
          <div className="p-4 px-6 border-b border-surface-container">
            <h3 className="font-label text-[10px] text-on-surface-variant uppercase tracking-widest font-bold">Data & Backup</h3>
          </div>
          
          <div className="p-2 space-y-1">
            <button className="w-full flex items-center justify-between p-4 rounded-2xl hover:bg-surface-container-low transition-colors active:scale-[0.98]">
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-primary bg-primary/10 p-2 rounded-xl">cloud_upload</span>
                <span className="font-headline font-bold text-on-surface text-base">Backup to Cloud</span>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant">chevron_right</span>
            </button>
            
            <button 
              onClick={handleClearData}
              className="w-full flex items-center justify-between p-4 rounded-2xl hover:bg-tertiary/5 transition-colors active:scale-[0.98] group"
            >
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-tertiary bg-tertiary/10 p-2 rounded-xl group-hover:bg-tertiary group-hover:text-white transition-colors">delete_forever</span>
                <span className="font-headline font-bold text-tertiary text-base">Clear All Data</span>
              </div>
            </button>
          </div>
        </section>
      </main>
      <BottomNavBar />
    </div>
  );
}
