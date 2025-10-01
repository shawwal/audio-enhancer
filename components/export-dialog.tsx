"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Progress } from "@/components/ui/progress"
import { Download, FileAudio, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface ExportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  audioFile: File
  processedBuffer: AudioBuffer | null
  fileName: string
}

export function ExportDialog({ open, onOpenChange, audioFile, processedBuffer, fileName }: ExportDialogProps) {
  const [format, setFormat] = useState<"wav" | "mp3">("wav")
  const [isExporting, setIsExporting] = useState(false)
  const [progress, setProgress] = useState(0)
  const { toast } = useToast()

  const exportAudio = async () => {
    setIsExporting(true)
    setProgress(0)
    console.log("[v0] Starting export as", format, processedBuffer ? "(enhanced)" : "(original)")

    try {
      let audioBuffer: AudioBuffer

      if (!processedBuffer) {
        console.log("[v0] No enhancement applied, exporting original audio...")
        setProgress(10)

        const arrayBuffer = await audioFile.arrayBuffer()
        console.log("[v0] File read, size:", arrayBuffer.byteLength)
        setProgress(30)

        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
        audioBuffer = await audioContext.decodeAudioData(arrayBuffer)
        console.log("[v0] Audio decoded, duration:", audioBuffer.duration, "seconds")
        setProgress(50)
      } else {
        console.log("[v0] Exporting enhanced audio...")
        audioBuffer = processedBuffer
        setProgress(50)
      }

      let blob: Blob
      let extension: string

      if (format === "wav") {
        console.log("[v0] Converting to WAV...")
        setProgress(60)
        const wav = audioBufferToWav(audioBuffer)
        setProgress(80)
        blob = new Blob([wav], { type: "audio/wav" })
        extension = "wav"
        console.log("[v0] WAV conversion complete, size:", blob.size)
      } else {
        // MP3 export
        console.log("[v0] Converting to MP3...")
        setProgress(55)
        const mp3Data = await audioBufferToMp3(audioBuffer, (p) => {
          setProgress(55 + p * 0.35)
          console.log("[v0] MP3 encoding progress:", Math.round(p * 100) + "%")
        })
        setProgress(95)
        blob = new Blob([mp3Data], { type: "audio/mpeg" })
        extension = "mp3"
        console.log("[v0] MP3 conversion complete, size:", blob.size)
      }

      setProgress(98)

      // Create download link
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      const suffix = processedBuffer ? "_enhanced" : "_extracted"
      a.download = fileName.replace(/\.[^/.]+$/, "") + `${suffix}.${extension}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)

      setProgress(100)
      console.log("[v0] Export complete:", a.download)

      toast({
        title: "Export Successful",
        description: `Your ${processedBuffer ? "enhanced" : "extracted"} audio has been downloaded as ${extension.toUpperCase()}.`,
      })

      setTimeout(() => {
        onOpenChange(false)
        setIsExporting(false)
        setProgress(0)
      }, 1000)
    } catch (error) {
      console.error("[v0] Export error:", error)
      toast({
        title: "Export Failed",
        description: error instanceof Error ? error.message : "There was an error exporting your audio.",
        variant: "destructive",
      })
      setIsExporting(false)
      setProgress(0)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md glass-effect">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileAudio className="h-5 w-5 text-primary" />
            Export {processedBuffer ? "Enhanced" : "Original"} Audio
          </DialogTitle>
          <DialogDescription>
            {processedBuffer
              ? "Export your professionally enhanced audio"
              : "Extract and export the original audio from your file"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <RadioGroup value={format} onValueChange={(v) => setFormat(v as "wav" | "mp3")} disabled={isExporting}>
            <div className="flex items-center space-x-3 rounded-lg border border-border/50 p-4 hover:bg-accent/50 transition-colors">
              <RadioGroupItem value="wav" id="wav" />
              <Label htmlFor="wav" className="flex-1 cursor-pointer">
                <div className="font-medium">WAV (Uncompressed)</div>
                <div className="text-xs text-muted-foreground">
                  Highest quality, larger file size • Professional standard
                </div>
              </Label>
            </div>

            <div className="flex items-center space-x-3 rounded-lg border border-border/50 p-4 hover:bg-accent/50 transition-colors">
              <RadioGroupItem value="mp3" id="mp3" />
              <Label htmlFor="mp3" className="flex-1 cursor-pointer">
                <div className="font-medium">MP3 (320kbps)</div>
                <div className="text-xs text-muted-foreground">High quality, smaller file size • Best for sharing</div>
              </Label>
            </div>
          </RadioGroup>

          {isExporting && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  {progress < 50 && !processedBuffer ? "Reading file..." : "Exporting..."}
                </span>
                <span className="font-mono">{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          )}

          <Button onClick={exportAudio} disabled={isExporting} className="w-full rounded-full" size="lg">
            {isExporting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Exporting...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                Export {format.toUpperCase()}
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function audioBufferToWav(buffer: AudioBuffer): ArrayBuffer {
  const length = buffer.length * buffer.numberOfChannels * 2 + 44
  const arrayBuffer = new ArrayBuffer(length)
  const view = new DataView(arrayBuffer)
  const channels: Float32Array[] = []
  let pos = 0

  const setUint16 = (data: number) => {
    view.setUint16(pos, data, true)
    pos += 2
  }
  const setUint32 = (data: number) => {
    view.setUint32(pos, data, true)
    pos += 4
  }

  // RIFF identifier
  setUint32(0x46464952)
  // file length
  setUint32(length - 8)
  // RIFF type
  setUint32(0x45564157)
  // format chunk identifier
  setUint32(0x20746d66)
  // format chunk length
  setUint32(16)
  // sample format (raw)
  setUint16(1)
  // channel count
  setUint16(buffer.numberOfChannels)
  // sample rate
  setUint32(buffer.sampleRate)
  // byte rate
  setUint32(buffer.sampleRate * buffer.numberOfChannels * 2)
  // block align
  setUint16(buffer.numberOfChannels * 2)
  // bits per sample
  setUint16(16)
  // data chunk identifier
  setUint32(0x61746164)
  // data chunk length
  setUint32(length - pos - 4)

  // Write interleaved data
  for (let i = 0; i < buffer.numberOfChannels; i++) {
    channels.push(buffer.getChannelData(i))
  }

  let offset = 0
  while (pos < length) {
    for (let i = 0; i < buffer.numberOfChannels; i++) {
      let sample = Math.max(-1, Math.min(1, channels[i][offset]))
      sample = sample < 0 ? sample * 0x8000 : sample * 0x7fff
      view.setInt16(pos, sample, true)
      pos += 2
    }
    offset++
  }

  return arrayBuffer
}

async function audioBufferToMp3(buffer: AudioBuffer, onProgress?: (progress: number) => void): Promise<Uint8Array> {
  // Dynamically import lamejs
  const lamejs = await import("lamejs")

  const channels = buffer.numberOfChannels
  const sampleRate = buffer.sampleRate
  const kbps = 320
  const mp3encoder = new lamejs.Mp3Encoder(channels, sampleRate, kbps)

  const samples = []
  const left = buffer.getChannelData(0)
  const right = channels > 1 ? buffer.getChannelData(1) : left

  // Convert float samples to 16-bit PCM
  const leftPCM = new Int16Array(left.length)
  const rightPCM = new Int16Array(right.length)

  for (let i = 0; i < left.length; i++) {
    leftPCM[i] = Math.max(-32768, Math.min(32767, left[i] * 32768))
    rightPCM[i] = Math.max(-32768, Math.min(32767, right[i] * 32768))
  }

  // Encode in chunks
  const chunkSize = 1152
  const totalChunks = Math.ceil(leftPCM.length / chunkSize)

  for (let i = 0; i < leftPCM.length; i += chunkSize) {
    const leftChunk = leftPCM.subarray(i, i + chunkSize)
    const rightChunk = rightPCM.subarray(i, i + chunkSize)
    const mp3buf = mp3encoder.encodeBuffer(leftChunk, rightChunk)
    if (mp3buf.length > 0) {
      samples.push(mp3buf)
    }

    if (onProgress) {
      onProgress(i / leftPCM.length)
    }
  }

  // Finish encoding
  const mp3buf = mp3encoder.flush()
  if (mp3buf.length > 0) {
    samples.push(mp3buf)
  }

  if (onProgress) {
    onProgress(1)
  }

  // Combine all chunks
  const totalLength = samples.reduce((acc, buf) => acc + buf.length, 0)
  const result = new Uint8Array(totalLength)
  let offset = 0
  for (const buf of samples) {
    result.set(buf, offset)
    offset += buf.length
  }

  return result
}
