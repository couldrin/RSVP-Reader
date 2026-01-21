'use client'

import { Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { useReaderStore } from '@/stores/reader-store'

const SPEED_PRESETS = [150, 250, 300, 400, 500, 600, 800]

export function SpeedControl() {
  const { wpm, setWpm } = useReaderStore()

  const decreaseSpeed = () => setWpm(Math.max(100, wpm - 50))
  const increaseSpeed = () => setWpm(Math.min(1000, wpm + 50))

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">Speed</span>
        <span className="text-sm font-bold text-primary">{wpm} WPM</span>
      </div>

      <div className="flex items-center gap-3">
        <Button variant="outline" size="icon" onClick={decreaseSpeed}>
          <Minus className="h-4 w-4" />
        </Button>

        <Slider
          value={[wpm]}
          onValueChange={([value]) => setWpm(value)}
          min={100}
          max={1000}
          step={10}
          className="flex-1"
        />

        <Button variant="outline" size="icon" onClick={increaseSpeed}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {SPEED_PRESETS.map((speed) => (
          <Button
            key={speed}
            variant={wpm === speed ? 'default' : 'outline'}
            size="sm"
            onClick={() => setWpm(speed)}
            className="min-w-[60px]"
          >
            {speed}
          </Button>
        ))}
      </div>
    </div>
  )
}
