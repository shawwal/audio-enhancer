"use client"

import type React from "react"

import { useState } from "react"
import { Upload, FileAudio, FileVideo, X } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"

interface UploadCardProps {
  onFileUpload: (file: File) => void
}

export function UploadCard({ onFileUpload }: UploadCardProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [fileName, setFileName] = useState<string | null>(null)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) {
      processFile(file)
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      processFile(file)
    }
  }

  const processFile = (file: File) => {
    console.log("[v0] Processing file:", file.name, file.type, file.size)
    setFileName(file.name)
    setIsProcessing(true)
    setProgress(0)

    // Simulate processing with progress
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          setIsProcessing(false)
          // Call onFileUpload after processing completes (not during render)
          setTimeout(() => {
            console.log("[v0] File processing complete, calling onFileUpload")
            onFileUpload(file)
          }, 0)
          return 100
        }
        return prev + 10
      })
    }, 200)
  }

  const clearFile = () => {
    setFileName(null)
    setProgress(0)
  }

  return (
    <Card className="glass-effect border-2 border-dashed border-border/50 p-8 lg:p-12">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center space-y-6 transition-all ${
          isDragging ? "scale-105 opacity-80" : ""
        }`}
      >
        {!fileName ? (
          <>
            <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Upload className="h-12 w-12" />
            </div>
            <div className="space-y-2 text-center">
              <h3 className="text-xl font-semibold tracking-tight">Drop your audio or video file</h3>
              <p className="text-sm text-muted-foreground max-w-md">
                Supports MP3, WAV, MP4, MOV, and more. Audio will be automatically extracted from video files.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <label htmlFor="file-upload">
                <Button className="rounded-full px-8" asChild>
                  <span>Choose File</span>
                </Button>
                <input
                  id="file-upload"
                  type="file"
                  className="sr-only"
                  accept="audio/*,video/*"
                  onChange={handleFileSelect}
                />
              </label>
            </div>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <FileAudio className="h-4 w-4" />
                <span>Audio</span>
              </div>
              <div className="flex items-center gap-2">
                <FileVideo className="h-4 w-4" />
                <span>Video</span>
              </div>
            </div>
          </>
        ) : (
          <div className="w-full space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <FileAudio className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-medium text-sm">{fileName}</p>
                  <p className="text-xs text-muted-foreground">
                    {isProcessing ? "Extracting audio..." : "Ready to enhance"}
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={clearFile} className="rounded-full">
                <X className="h-4 w-4" />
              </Button>
            </div>
            {isProcessing && (
              <div className="space-y-2">
                <Progress value={progress} className="h-2" />
                <p className="text-xs text-center text-muted-foreground">{progress}% complete</p>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  )
}
