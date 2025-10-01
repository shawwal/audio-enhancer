"use client"

import { Upload, Sliders, History } from "lucide-react"
import { cn } from "@/lib/utils"

interface MobileNavProps {
  activeTab: "upload" | "enhance" | "history"
  onTabChange: (tab: "upload" | "enhance" | "history") => void
}

export function MobileNav({ activeTab, onTabChange }: MobileNavProps) {
  const navItems = [
    { id: "upload" as const, icon: Upload, label: "Upload" },
    { id: "enhance" as const, icon: Sliders, label: "Enhance" },
    { id: "history" as const, icon: History, label: "History" },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border/50 glass-effect-strong lg:hidden">
      <div className="flex items-center justify-around px-4 py-2 safe-area-inset-bottom">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={cn(
              "flex flex-col items-center gap-1 rounded-xl px-6 py-2 transition-all",
              activeTab === item.id ? "text-primary" : "text-muted-foreground",
            )}
          >
            <item.icon className={cn("h-6 w-6 transition-all", activeTab === item.id && "scale-110")} />
            <span className="text-xs font-medium">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  )
}
