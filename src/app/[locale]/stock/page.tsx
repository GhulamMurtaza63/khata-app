"use client";

import React, { useState } from "react";
import { useTranslations } from 'next-intl';
import TopAppBar from "@/components/TopAppBar";
import BottomNavBar from "@/components/BottomNavBar";
import { useInventory } from '@/hooks/useInventory';

export default function StockPage() {
  const tNav = useTranslations('Nav');
  const { items, updateQuantity } = useInventory();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = items.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background pb-36">
      <TopAppBar />
      
      <main className="pt-24 px-6 space-y-6 max-w-md mx-auto">
        <div className="flex justify-between items-end">
          <h2 className="font-headline font-extrabold text-2xl text-primary tracking-tight">
            {tNav('stock')}
          </h2>
          <button className="flex items-center gap-1 text-on-primary font-label text-xs uppercase font-extrabold tracking-widest active:scale-95 transition-transform bg-primary px-3 py-1.5 rounded-full shadow-md shadow-primary/20">
            <span className="material-symbols-outlined text-[16px]">add</span>
            New Item
          </button>
        </div>

        {/* Search Bar */}
        <div className="w-full relative">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant">
            search
          </span>
          <input
            type="text"
            placeholder="Search items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-container-low pl-12 pr-4 py-3.5 rounded-2xl outline-none focus:bg-surface-container font-body text-sm transition-colors border-2 border-transparent focus:border-primary/20"
          />
        </div>

        {/* Inventory List */}
        <section className="space-y-4 pt-2">
          {filteredItems.length > 0 ? (
            filteredItems.map((item) => {
              const isLowStock = item.quantity <= 5;
              const isOutOfStock = item.quantity === 0;

              return (
                <div 
                  key={item.id}
                  className={`bg-surface-container-lowest p-4 rounded-3xl flex flex-col gap-4 shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-all ${isOutOfStock ? 'border-2 border-tertiary-container ring-4 ring-tertiary/5' : 'border border-surface-container-low'}`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-sm ${isOutOfStock ? 'bg-tertiary-container text-tertiary' : isLowStock ? 'bg-orange-100 text-orange-600' : 'bg-primary-container text-primary'}`}>
                        <span className="material-symbols-outlined rounded">
                          {isOutOfStock ? 'warning' : 'inventory_2'}
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <span className="font-headline font-bold text-on-surface text-base">
                          {item.name}
                        </span>
                        <span className="font-body text-[12px] font-bold text-on-surface-variant mt-0.5">
                          Rs. {item.price}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center bg-surface-container-low rounded-2xl p-2 pl-4">
                    <div className="flex flex-col">
                      <span className="font-label text-[10px] uppercase tracking-widest font-extrabold text-on-surface-variant/70">
                        In Stock
                      </span>
                      <span className={`font-headline font-black text-xl ${isOutOfStock ? 'text-tertiary' : isLowStock ? 'text-orange-500' : 'text-primary'}`}>
                        {item.quantity}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => updateQuantity(item.id, -1)}
                        disabled={isOutOfStock}
                        className="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center text-on-surface-variant active:scale-90 transition-transform disabled:opacity-50"
                      >
                        <span className="material-symbols-outlined">remove</span>
                      </button>
                      <button 
                        onClick={() => updateQuantity(item.id, 1)}
                        className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center active:scale-90 transition-transform shadow-lg shadow-primary/20"
                      >
                        <span className="material-symbols-outlined">add</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center p-8 bg-surface-container rounded-3xl border-2 border-dashed border-on-surface-variant/20">
              <span className="material-symbols-outlined text-4xl text-on-surface-variant/40 mb-2">
                inventory_2
              </span>
              <p className="font-headline font-bold text-on-surface-variant/60">
                {searchQuery ? "No item found" : "Stock khali hai"}
              </p>
            </div>
          )}
        </section>
      </main>

      <BottomNavBar />
    </div>
  );
}
