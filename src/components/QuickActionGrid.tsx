import React from "react";
import {useTranslations} from 'next-intl';

interface QuickActionGridProps {
  onEntryClick: () => void;
}

export default function QuickActionGrid({ onEntryClick }: QuickActionGridProps) {
  const t = useTranslations('Dashboard');
  
  const actions = [
    { icon: "person_add", label: t('naya_khata'), color: "bg-primary-container text-primary" },
    { 
      icon: "add", 
      label: t('entry'), 
      color: "bg-primary text-white bg-gradient-to-br from-primary to-primary-container",
      highlight: true,
      onClick: onEntryClick
    },
    { icon: "mic", label: t('voice'), color: "bg-secondary-container text-secondary", onClick: onEntryClick },
  ];

  return (
    <section className="grid grid-cols-3 gap-5 w-full">
      {actions.map((action) => (
        <button
          key={action.label}
          onClick={action.onClick}
          className="flex flex-col items-center justify-center gap-3 p-4 bg-surface-container-lowest rounded-2xl shadow-[0_8px_24px_-4px_rgba(0,0,0,0.06)] active:scale-95 transition-all duration-200"
        >
          <div className={`w-14 h-14 rounded-full flex items-center justify-center ${action.color}`}>
            <span className="material-symbols-outlined font-bold text-2xl">
              {action.icon}
            </span>
          </div>
          <span className="font-label text-[11px] uppercase tracking-tighter text-on-surface font-extrabold text-center">
            {action.label}
          </span>
        </button>
      ))}
    </section>
  );
}
