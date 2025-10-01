"use client"

import { Upload, Sliders, History } from "lucide-react"
import { cn } from "@/lib/utils"

interface SidebarProps {
  activeTab: "upload" | "enhance" | "history"
  onTabChange: (tab: "upload" | "enhance" | "history") => void
}

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const navItems = [
    { id: "upload" as const, icon: Upload, label: "Upload" },
    { id: "enhance" as const, icon: Sliders, label: "Enhance" },
    { id: "history" as const, icon: History, label: "History" },
  ]

  return (
    <aside className="fixed inset-y-0 left-0 z-50 hidden w-20 flex-col border-r border-border/50 glass-effect-strong lg:flex">
      <div className="flex h-16 items-center justify-center border-b border-border/50">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground font-bold text-lg">
          A
        </div>
      </div>
      <nav className="flex flex-1 flex-col items-center gap-2 p-4">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={cn(
              "group relative flex h-12 w-12 flex-col items-center justify-center gap-1 rounded-xl transition-all",
              activeTab === item.id
                ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
            )}
          >
            <item.icon className="h-5 w-5" />
            <span className="sr-only">{item.label}</span>
          </button>
        ))}
      </nav>
    </aside>
  )
}
