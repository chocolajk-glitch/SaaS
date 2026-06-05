"use client";

import { useState, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface Tab {
  key: string;
  label: string;
  badge?: ReactNode;
  content: ReactNode;
}

interface TabsProps {
  tabs: Tab[];
  defaultKey?: string;
  className?: string;
}

export function Tabs({ tabs, defaultKey, className }: TabsProps) {
  const [active, setActive] = useState(defaultKey || tabs[0]?.key);

  return (
    <div className={className}>
      <div className="border-b border-neutral-200 mb-6">
        <nav className="flex gap-1 -mb-px overflow-x-auto">
          {tabs.map((tab) => {
            const isActive = active === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActive(tab.key)}
                className={cn(
                  "px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors",
                  isActive
                    ? "border-brand-600 text-brand-700"
                    : "border-transparent text-neutral-600 hover:text-neutral-900 hover:border-neutral-300"
                )}
              >
                {tab.label}
                {tab.badge && <span className="ml-2">{tab.badge}</span>}
              </button>
            );
          })}
        </nav>
      </div>
      <div>
        {tabs.map((tab) => (
          <div key={tab.key} hidden={active !== tab.key}>
            {tab.content}
          </div>
        ))}
      </div>
    </div>
  );
}
