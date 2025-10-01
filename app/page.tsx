"use client"

import { useState } from "react"
import { Moon, Sun } from "lucide-react"
import { UploadCard } from "@/components/upload-card"
import { EnhancementPanel } from "@/components/enhancement-panel"
import { AudioPlayer } from "@/components/audio-player"
import { HistoryPanel } from "@/components/history-panel"
import { Sidebar } from "@/components/sidebar"
import { MobileNav } from "@/components/mobile-nav"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"

export default function AudioToolPage() {
  const [activeTab, setActiveTab] = useState<"upload" | "enhance" | "history">("upload")
  const [isDark, setIsDark] = useState(true)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [audioFile, setAudioFile] = useState<File | null>(null)
  const [fileName, setFileName] = useState<string>("")
  const { toast } = useToast()

  const toggleTheme = () => {
    setIsDark(!isDark)
    document.documentElement.classList.toggle("dark")
  }

  const handleFileUpload = async (file: File) => {
    console.log("[v0] Starting file upload:", file.name, file.type, file.size)
    setFileName(file.name)
    setAudioFile(file)

    const url = URL.createObjectURL(file)
    setAudioUrl(url)
    console.log("[v0] Created object URL:", url)

    toast({
      title: "File loaded successfully",
      description: `${file.name} is ready for playback and export`,
    })
  }

  return (
    <div className={isDark ? "dark" : ""}>
      <div className="min-h-screen bg-background text-foreground">
        {/* Desktop Sidebar */}
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

        {/* Main Content */}
        <div className="lg:pl-20">
          {/* Header */}
          <header className="sticky top-0 z-40 glass-effect border-b border-border/50">
            <div className="flex h-16 items-center justify-between px-4 lg:px-8">
              <div>
                <h1 className="text-lg font-semibold tracking-tight">Audio Enhancer</h1>
                <p className="text-xs text-muted-foreground">Extract and enhance audio with precision</p>
              </div>
              <Button variant="ghost" size="icon" onClick={toggleTheme} className="rounded-full">
                {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </Button>
            </div>
          </header>

          {/* Content Area */}
          <main className="p-4 pb-24 lg:p-8 lg:pb-8">
            <div className="mx-auto max-w-6xl space-y-6">
              {activeTab === "upload" && (
                <>
                  <UploadCard onFileUpload={handleFileUpload} />
                  {audioUrl && audioFile && (
                    <div className="space-y-6">
                      <AudioPlayer audioUrl={audioUrl} fileName={fileName} />
                      <EnhancementPanel audioFile={audioFile} fileName={fileName} />
                    </div>
                  )}
                </>
              )}

              {activeTab === "enhance" && audioUrl && audioFile && (
                <div className="space-y-6">
                  <AudioPlayer audioUrl={audioUrl} fileName={fileName} />
                  <EnhancementPanel audioFile={audioFile} fileName={fileName} />
                </div>
              )}

              {activeTab === "history" && <HistoryPanel />}
            </div>
          </main>
        </div>

        {/* Mobile Bottom Navigation */}
        <MobileNav activeTab={activeTab} onTabChange={setActiveTab} />
      </div>
    </div>
  )
}
