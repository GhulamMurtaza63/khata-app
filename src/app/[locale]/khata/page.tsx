"use client";

import React, { useState } from "react";
import { useTranslations } from 'next-intl';
import TopAppBar from "@/components/TopAppBar";
import BottomNavBar from "@/components/BottomNavBar";
import { useTransactions } from '@/hooks/useTransactions';

export default function KhataPage() {
  const t = useTranslations('Dashboard');
  const tNav = useTranslations('Nav');
  const { getCustomerBalances } = useTransactions();
  const [searchQuery, setSearchQuery] = useState('');

  const customerBalances = getCustomerBalances().filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background pb-36">
      <TopAppBar />
      
      <main className="pt-24 px-6 space-y-6 max-w-md mx-auto">
        <div className="flex justify-between items-end">
          <h2 className="font-headline font-extrabold text-2xl text-primary tracking-tight">
            {tNav('khata')}
          </h2>
          <button className="flex items-center gap-1 text-secondary font-label text-xs uppercase font-extrabold tracking-widest active:scale-95 transition-transform bg-secondary/10 px-3 py-1.5 rounded-full">
            <span className="material-symbols-outlined text-[16px]">add</span>
            {t('naya_khata')}
          </button>
        </div>

        {/* Search Bar */}
        <div className="w-full relative">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant">
            search
          </span>
          <input
            type="text"
            placeholder="Search customer..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-container-low pl-12 pr-4 py-3.5 rounded-2xl outline-none focus:bg-surface-container font-body text-sm transition-colors border-2 border-transparent focus:border-primary/20"
          />
        </div>

        {/* Customers List */}
        <section className="space-y-3 pt-2">
          {customerBalances.length > 0 ? (
            customerBalances.map((customer) => {
              const isMilnaHai = customer.balance >= 0;
              return (
                <div 
                  key={customer.name}
                  className="bg-surface-container-lowest p-4 rounded-3xl flex justify-between items-center shadow-[0_4px_16px_rgba(0,0,0,0.04)] active:scale-[0.98] transition-transform cursor-pointer border border-surface-container-lowest hover:border-surface-container"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-surface-container rounded-full flex items-center justify-center text-primary font-bold text-sm">
                      {customer.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div className="flex flex-col">
                      <span className="font-headline font-bold text-on-surface text-base">
                        {customer.name}
                      </span>
                      <span className="font-body text-[11px] text-on-surface-variant mt-0.5">
                        {isMilnaHai ? "Receivable" : "Payable"}
                      </span>
                    </div>
                  </div>
                  
                  <div className="text-right flex flex-col items-end">
                    <span className={`font-headline font-black text-lg ${isMilnaHai ? 'text-secondary' : 'text-tertiary'}`}>
                      Rs. {Math.abs(customer.balance)}
                    </span>
                    <span className={`font-label text-[9px] uppercase tracking-widest font-extrabold px-2 py-0.5 mt-1 rounded-sm ${isMilnaHai ? 'bg-secondary/10 text-secondary' : 'bg-tertiary/10 text-tertiary'}`}>
                      {isMilnaHai ? t('milna_hai') : t('dena_hai')}
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center p-8 bg-surface-container rounded-3xl border-2 border-dashed border-on-surface-variant/20">
              <span className="material-symbols-outlined text-4xl text-on-surface-variant/40 mb-2">
                group_off
              </span>
              <p className="font-headline font-bold text-on-surface-variant/60">
                {searchQuery ? "No customer found" : "Koi khata nahi hai"}
              </p>
            </div>
          )}
        </section>
      </main>

      <BottomNavBar />
    </div>
  );
}
