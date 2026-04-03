"use client";

import React, { useState } from "react";
import { useTranslations } from 'next-intl';
import TopAppBar from "@/components/TopAppBar";
import BottomNavBar from "@/components/BottomNavBar";
import FinancialCard from "@/components/FinancialCard";
import QuickActionGrid from "@/components/QuickActionGrid";
import AddEntryModal from "@/components/AddEntryModal";
import { useTransactions } from '@/hooks/useTransactions';

export default function Dashboard() {
  const t = useTranslations('Dashboard');
  const [isEntryModalOpen, setIsEntryModalOpen] = useState(false);
  const { transactions, getTotalIncome, getTotalDebt } = useTransactions();

  const recentActivity = transactions.slice(0, 5);

  return (
    <div className="min-h-screen bg-background pb-36">
      <TopAppBar />
      
      <main className="pt-24 px-6 space-y-8 max-w-md mx-auto">
        {/* Welcome Section */}
        <section className="animate-in fade-in slide-in-from-top-4 duration-700">
          <h2 className="font-headline font-extrabold text-2xl tracking-tight text-primary">
            {t('greeting', { name: 'Murtaza Bhai' })}
          </h2>
          <p className="font-body text-on-surface-variant text-sm mt-1">
            {t('friday_blessing')} <span className="font-bold text-primary italic">{t('reminders_pending', { count: 3 })}</span>
          </p>
        </section>

        {/* Financial Overview */}
        <section className="grid grid-cols-2 gap-4">
          <FinancialCard type="milna-hai" amount={getTotalDebt()} label={t('milna_hai')} />
          <FinancialCard type="dena-hai" amount={getTotalIncome()} label={t('dena_hai')} />
        </section>

        {/* Quick Actions */}
        <QuickActionGrid 
          onEntryClick={() => setIsEntryModalOpen(true)} 
        />

        {/* AI Insight Card */}
        <section className="relative overflow-hidden bg-primary p-6 rounded-3xl text-white shadow-xl shadow-primary/20">
          <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
          <div className="flex items-center gap-3 mb-3">
            <span className="material-symbols-outlined text-primary-container" style={{ fontVariationSettings: "'FILL' 1" }}>
              smart_toy
            </span>
            <span className="font-label uppercase tracking-widest text-[10px] font-bold text-primary-fixed">
              {t('ai_recommendation')}
            </span>
          </div>
          <p className="font-headline text-lg font-semibold leading-relaxed">
            {t('ai_cheeni_tip')}
          </p>
        </section>

        {/* Recent Activity */}
        <section className="space-y-4 pb-4">
          <div className="flex justify-between items-end px-1">
            <h3 className="font-headline font-extrabold text-xl">{t('recent_activity')}</h3>
            <button className="text-primary font-label text-xs uppercase font-extrabold tracking-wider hover:underline underline-offset-4">
              {t('view_all')}
            </button>
          </div>
          
          <div className="space-y-3">
            {recentActivity.length > 0 ? recentActivity.map((item) => (
              <div 
                key={item.id}
                className="bg-surface-container-lowest p-5 rounded-2xl flex items-center justify-between shadow-[0_4px_12px_rgba(0,0,0,0.03)] active:scale-[0.98] transition-transform"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-surface-container rounded-full flex items-center justify-center text-primary font-bold text-sm">
                    {item.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="flex flex-col">
                    <span className="font-headline font-bold text-on-surface">
                      {item.name}
                    </span>
                    <span className="font-body text-[11px] text-on-surface-variant">
                      {new Date(item.timestamp).toLocaleString(undefined, { 
                        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
                      })}
                    </span>
                  </div>
                </div>
                <div className="text-right flex flex-col">
                  <span className={`font-headline font-black text-lg ${item.type === 'income' ? 'text-secondary' : 'text-tertiary'}`}>
                    {item.type === 'income' ? '+' : '-'} Rs. {item.amount}
                  </span>
                  <span className={`font-label text-[9px] uppercase tracking-widest font-extrabold ${item.type === 'income' ? 'text-secondary/80' : 'text-tertiary/80'}`}>
                    {item.type === 'income' ? t('paisa_aaya') : t('udhaar_diya')}
                  </span>
                </div>
              </div>
            )) : (
               <div className="text-center p-8 bg-surface-container-lowest rounded-2xl border-2 border-dashed border-surface-container font-body text-sm text-on-surface-variant">
                 Koi recent entry nahi hai. Naya khata banayein!
               </div>
            )}
          </div>
        </section>
      </main>

      <AddEntryModal isOpen={isEntryModalOpen} onClose={() => setIsEntryModalOpen(false)} />
      <BottomNavBar />
    </div>
  );
}
