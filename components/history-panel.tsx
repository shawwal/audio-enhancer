"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileAudio, Download, Play, MoreVertical } from "lucide-react"

const historyItems = [
  {
    id: 1,
    name: "Shattered Reality - Enhanced.mp3",
    date: "2 hours ago",
    preset: "Vocal Isolation",
    duration: "3:24",
  },
  {
    id: 2,
    name: "Podcast Episode 42.wav",
    date: "Yesterday",
    preset: "Podcast Clarity",
    duration: "45:12",
  },
  {
    id: 3,
    name: "Concert Recording.mp4",
    date: "3 days ago",
    preset: "Music Enhancement",
    duration: "1:23:45",
  },
]

export function HistoryPanel() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Processing History</h2>
        <p className="text-sm text-muted-foreground mt-1">Your recently enhanced audio files</p>
      </div>

      <div className="space-y-3">
        {historyItems.map((item) => (
          <Card key={item.id} className="glass-effect p-4 lg:p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary flex-shrink-0">
                <FileAudio className="h-6 w-6" />
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-sm truncate">{item.name}</h3>
                <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                  <span>{item.date}</span>
                  <span>•</span>
                  <span>{item.preset}</span>
                  <span>•</span>
                  <span>{item.duration}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <Button variant="ghost" size="icon" className="rounded-full h-9 w-9">
                  <Play className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="rounded-full h-9 w-9">
                  <Download className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="rounded-full h-9 w-9">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
