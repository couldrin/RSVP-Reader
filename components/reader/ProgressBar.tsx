'use client'

import { Slider } from '@/components/ui/slider'
import { useRSVP } from '@/hooks/useRSVP'

function formatTime(seconds: number): string {
  if (seconds < 60) return `${seconds}s`
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  if (minutes < 60) return `${minutes}m ${remainingSeconds}s`
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  return `${hours}h ${remainingMinutes}m`
}

export function ProgressBar() {
  const { progress, currentIndex, totalWords, timeRemaining, seekByPercent, isPlaying } = useRSVP()

  if (totalWords === 0) {
    return null
  }

  return (
    <div className="space-y-2">
      <Slider
        value={[progress]}
        onValueChange={([value]) => seekByPercent(value)}
        min={0}
        max={100}
        step={0.1}
        disabled={isPlaying}
        className="w-full"
      />

      <div className="flex justify-between text-xs text-muted-foreground">
        <span>
          Word {currentIndex + 1} of {totalWords}
        </span>
        <span>{Math.round(progress)}%</span>
        <span>{formatTime(timeRemaining)} remaining</span>
      </div>
    </div>
  )
}
