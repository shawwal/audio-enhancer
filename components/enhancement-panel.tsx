"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Mic, Music, Volume2, Download, Sparkles, AlertCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { ExportDialog } from "@/components/export-dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface EnhancementPanelProps {
  audioFile: File
  fileName: string
}

export function EnhancementPanel({ audioFile, fileName }: EnhancementPanelProps) {
  const [vocals, setVocals] = useState([75])
  const [music, setMusic] = useState([50])
  const [noise, setNoise] = useState([25])
  const [autoNormalize, setAutoNormalize] = useState(true)
  const [preset, setPreset] = useState("vocal-isolation")
  const [isProcessing, setIsProcessing] = useState(false)
  const [showExportDialog, setShowExportDialog] = useState(false)
  const [processedBuffer, setProcessedBuffer] = useState<AudioBuffer | null>(null)
  const { toast } = useToast()

  const isLargeFile = audioFile.size > 500 * 1024 * 1024

  const applyPreset = (presetValue: string) => {
    setPreset(presetValue)
    switch (presetValue) {
      case "vocal-isolation":
        setVocals([85])
        setMusic([30])
        setNoise([10])
        break
      case "noise-reduction":
        setVocals([70])
        setMusic([60])
        setNoise([5])
        break
      case "music-enhancement":
        setVocals([40])
        setMusic([90])
        setNoise([15])
        break
      case "podcast-clarity":
        setVocals([95])
        setMusic([20])
        setNoise([5])
        setAutoNormalize(true)
        break
      case "custom":
        break
    }
  }

  const applyEnhancement = async () => {
    setIsProcessing(true)
    console.log("[v0] Starting audio enhancement...")

    try {
      console.log("[v0] Reading file:", audioFile.name, "size:", audioFile.size)

      let arrayBuffer: ArrayBuffer
      try {
        // For large files, this might take a while or fail
        arrayBuffer = await audioFile.arrayBuffer()
        console.log("[v0] File read successfully, size:", arrayBuffer.byteLength)
      } catch (readError) {
        console.error("[v0] Failed to read file:", readError)
        throw new Error("Unable to read file. The file may be too large or corrupted.")
      }

      // Create audio context
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      console.log("[v0] Decoding audio data...")

      let decodedBuffer: AudioBuffer
      try {
        decodedBuffer = await audioContext.decodeAudioData(arrayBuffer)
        console.log("[v0] Audio decoded successfully, duration:", decodedBuffer.duration, "seconds")
      } catch (decodeError) {
        console.error("[v0] Failed to decode audio:", decodeError)
        throw new Error("Unable to decode audio. The file format may not be supported.")
      }

      // Create offline context for processing
      const offlineContext = new OfflineAudioContext(
        decodedBuffer.numberOfChannels,
        decodedBuffer.length,
        decodedBuffer.sampleRate,
      )

      // Create source
      const source = offlineContext.createBufferSource()
      source.buffer = decodedBuffer

      // Apply professional audio processing chain

      // 1. High-pass filter (remove low-frequency rumble)
      const highpass = offlineContext.createBiquadFilter()
      highpass.type = "highpass"
      highpass.frequency.value = 80
      highpass.Q.value = 0.7

      // 2. EQ for vocal clarity
      const midBoost = offlineContext.createBiquadFilter()
      midBoost.type = "peaking"
      midBoost.frequency.value = 3000
      midBoost.Q.value = 1.0
      midBoost.gain.value = (vocals[0] / 100) * 6

      // 3. De-esser (reduce harsh sibilance)
      const deEsser = offlineContext.createBiquadFilter()
      deEsser.type = "peaking"
      deEsser.frequency.value = 8000
      deEsser.Q.value = 2.0
      deEsser.gain.value = -3

      // 4. Low-pass filter for noise reduction
      const lowpass = offlineContext.createBiquadFilter()
      lowpass.type = "lowpass"
      lowpass.frequency.value = 16000 - (noise[0] / 100) * 8000
      lowpass.Q.value = 0.7

      // 5. Compression for consistent levels
      const compressor = offlineContext.createDynamicsCompressor()
      compressor.threshold.value = -24
      compressor.knee.value = 30
      compressor.ratio.value = 4
      compressor.attack.value = 0.003
      compressor.release.value = 0.25

      // 6. Final gain for normalization
      const gainNode = offlineContext.createGain()
      if (autoNormalize) {
        gainNode.gain.value = 1.2
      } else {
        gainNode.gain.value = 1.0
      }

      // Connect the processing chain
      source.connect(highpass)
      highpass.connect(midBoost)
      midBoost.connect(deEsser)
      deEsser.connect(lowpass)
      lowpass.connect(compressor)
      compressor.connect(gainNode)
      gainNode.connect(offlineContext.destination)

      // Start processing
      source.start(0)
      console.log("[v0] Rendering audio with enhancements...")
      const renderedBuffer = await offlineContext.startRendering()

      console.log("[v0] Audio processing complete, rendered duration:", renderedBuffer.duration, "seconds")

      setProcessedBuffer(renderedBuffer)

      toast({
        title: "Enhancement Applied",
        description: "Professional audio processing complete with EQ, compression, and noise reduction.",
      })

      setIsProcessing(false)
    } catch (error) {
      console.error("[v0] Audio enhancement error:", error)
      toast({
        title: "Enhancement Failed",
        description: error instanceof Error ? error.message : "There was an error processing your audio.",
        variant: "destructive",
      })
      setIsProcessing(false)
    }
  }

  const handleExport = () => {
    setShowExportDialog(true)
  }

  return (
    <>
      <Card className="glass-effect p-6 lg:p-8">
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold tracking-tight flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                Enhancement Controls
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Professional-grade audio processing with EQ, compression & noise reduction
              </p>
            </div>
          </div>

          {isLargeFile && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Large file detected ({(audioFile.size / (1024 * 1024 * 1024)).toFixed(2)} GB). Enhancement may take
                several minutes. You can export the original audio without enhancement.
              </AlertDescription>
            </Alert>
          )}

          {/* Preset Selector */}
          <div className="space-y-3">
            <Label htmlFor="preset" className="text-sm font-medium">
              Enhancement Preset
            </Label>
            <Select value={preset} onValueChange={applyPreset}>
              <SelectTrigger id="preset" className="glass-effect border-border/50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="vocal-isolation">Vocal Isolation</SelectItem>
                <SelectItem value="noise-reduction">Noise Reduction</SelectItem>
                <SelectItem value="music-enhancement">Music Enhancement</SelectItem>
                <SelectItem value="podcast-clarity">Podcast Clarity</SelectItem>
                <SelectItem value="custom">Custom</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Volume Sliders */}
          <div className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium flex items-center gap-2">
                  <Mic className="h-4 w-4 text-primary" />
                  Vocals
                </Label>
                <span className="text-sm font-mono text-muted-foreground">{vocals[0]}%</span>
              </div>
              <Slider value={vocals} onValueChange={setVocals} max={100} step={1} className="cursor-pointer" />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium flex items-center gap-2">
                  <Music className="h-4 w-4 text-chart-2" />
                  Music
                </Label>
                <span className="text-sm font-mono text-muted-foreground">{music[0]}%</span>
              </div>
              <Slider value={music} onValueChange={setMusic} max={100} step={1} className="cursor-pointer" />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium flex items-center gap-2">
                  <Volume2 className="h-4 w-4 text-chart-3" />
                  Background Noise
                </Label>
                <span className="text-sm font-mono text-muted-foreground">{noise[0]}%</span>
              </div>
              <Slider value={noise} onValueChange={setNoise} max={100} step={1} className="cursor-pointer" />
            </div>
          </div>

          {/* Auto Normalize Toggle */}
          <div className="flex items-center justify-between rounded-xl bg-accent/50 p-4">
            <div className="space-y-0.5">
              <Label htmlFor="auto-normalize" className="text-sm font-medium cursor-pointer">
                Automatic Volume Normalization
              </Label>
              <p className="text-xs text-muted-foreground">Maintain consistent audio levels throughout</p>
            </div>
            <Switch id="auto-normalize" checked={autoNormalize} onCheckedChange={setAutoNormalize} />
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Button className="flex-1 rounded-full" size="lg" onClick={applyEnhancement} disabled={isProcessing}>
              <Sparkles className="mr-2 h-4 w-4" />
              {isProcessing ? "Processing..." : "Apply Enhancement"}
            </Button>
            <Button
              variant="outline"
              className="rounded-full glass-effect bg-transparent"
              size="lg"
              onClick={handleExport}
            >
              <Download className="mr-2 h-4 w-4" />
              Export {processedBuffer ? "Enhanced" : "Original"}
            </Button>
          </div>
        </div>
      </Card>

      <ExportDialog
        open={showExportDialog}
        onOpenChange={setShowExportDialog}
        audioFile={audioFile}
        processedBuffer={processedBuffer}
        fileName={fileName}
      />
    </>
  )
}
