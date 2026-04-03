import React from "react";
import {useTranslations} from 'next-intl';

interface FinancialCardProps {
  type: "milna-hai" | "dena-hai";
  amount: number;
  label: string;
}

export default function FinancialCard({ type, amount, label }: FinancialCardProps) {
  const t = useTranslations('Dashboard');
  const isPositive = type === "milna-hai";
  
  return (
    <div className={`p-5 rounded-2xl flex flex-col justify-between h-36 w-full transition-transform active:scale-95 duration-200 shadow-sm
      ${isPositive 
        ? "bg-secondary-container text-on-secondary-container" 
        : "bg-tertiary-container text-on-tertiary-container"
      }
    `}>
      <div className="flex items-center gap-2">
        <span 
          className="material-symbols-outlined text-2xl font-bold"
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          {isPositive ? "arrow_downward" : "arrow_upward"}
        </span>
        <span className="font-label text-[10px] uppercase tracking-widest font-bold leading-tight">
          {label}
        </span>
      </div>
      <div className="flex flex-col">
        <span className="font-label text-[9px] uppercase tracking-tighter opacity-70">
          {t('total_amount')}
        </span>
        <h2 className="font-headline font-extrabold text-2xl tracking-tighter">
          Rs. {amount.toLocaleString()}
        </h2>
      </div>
    </div>
  );
}
