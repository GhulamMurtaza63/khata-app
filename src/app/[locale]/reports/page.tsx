"use client";

import React from "react";
import { useTranslations } from 'next-intl';
import TopAppBar from "@/components/TopAppBar";
import BottomNavBar from "@/components/BottomNavBar";
import { useTransactions } from '@/hooks/useTransactions';

export default function ReportsPage() {
  const tNav = useTranslations('Nav');
  const tDash = useTranslations('Dashboard');
  const { getTotalIncome, getTotalDebt } = useTransactions();

  const income = getTotalIncome();
  const debt = getTotalDebt();
  const total = income + debt;
  
  const incomePercent = total === 0 ? 0 : Math.round((income / total) * 100);
  const debtPercent = total === 0 ? 0 : Math.round((debt / total) * 100);

  return (
    <div className="min-h-screen bg-background pb-36">
      <TopAppBar />
      <main className="pt-24 px-6 space-y-8 max-w-md mx-auto">
        <h2 className="font-headline font-extrabold text-2xl text-primary tracking-tight">
          {tNav('reports')}
        </h2>

        {/* Summary Overview */}
        <section className="bg-surface-container-lowest p-6 rounded-3xl shadow-[0_4px_16px_rgba(0,0,0,0.04)] border border-surface-container-lowest space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="font-headline font-bold text-on-surface">Financial Overview</h3>
            <span className="material-symbols-outlined text-primary bg-primary/10 p-2 rounded-xl">
              analytics
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-end">
              <span className="font-body text-sm text-on-surface-variant font-bold">Total Collection</span>
              <span className="font-headline font-black text-xl text-secondary">Rs. {income}</span>
            </div>
            <div className="w-full h-3 bg-surface-container rounded-full overflow-hidden">
              <div 
                className="h-full bg-secondary rounded-full" 
                style={{ width: `${incomePercent}%` }}
              />
            </div>
            <span className="text-right font-label text-[10px] text-secondary font-bold">{incomePercent}%</span>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-end">
              <span className="font-body text-sm text-on-surface-variant font-bold">Total Udhaar Given</span>
              <span className="font-headline font-black text-xl text-tertiary">Rs. {debt}</span>
            </div>
            <div className="w-full h-3 bg-surface-container rounded-full overflow-hidden">
              <div 
                className="h-full bg-tertiary rounded-full" 
                style={{ width: `${debtPercent}%` }}
              />
            </div>
            <span className="text-right font-label text-[10px] text-tertiary font-bold">{debtPercent}%</span>
          </div>
        </section>

        {/* Export / Share actions */}
        <section className="grid grid-cols-2 gap-4">
          <button className="flex flex-col items-center justify-center p-4 bg-primary/10 rounded-2xl text-primary active:scale-95 transition-transform">
            <span className="material-symbols-outlined mb-2 text-2xl">picture_as_pdf</span>
            <span className="font-label text-xs uppercase font-extrabold tracking-widest">Export PDF</span>
          </button>
          <button className="flex flex-col items-center justify-center p-4 bg-secondary/10 rounded-2xl text-secondary active:scale-95 transition-transform">
            <span className="material-symbols-outlined mb-2 text-2xl">share</span>
            <span className="font-label text-xs uppercase font-extrabold tracking-widest">Share Report</span>
          </button>
        </section>
      </main>
      <BottomNavBar />
    </div>
  );
}
