'use client'

import { Play, Pause, RotateCcw, SkipBack, SkipForward } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip'
import { useRSVP } from '@/hooks/useRSVP'
import { useReaderStore } from '@/stores/reader-store'

export function ReaderControls() {
  const { isPlaying, toggle, restart, currentIndex, totalWords } = useRSVP()
  const { previousWord, nextWord } = useReaderStore()

  const canPlay = totalWords > 0 && currentIndex < totalWords - 1

  return (
    <TooltipProvider>
      <div className="flex items-center justify-center gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              onClick={restart}
              disabled={totalWords === 0}
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Restart (R)</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              onClick={previousWord}
              disabled={currentIndex === 0 || isPlaying}
            >
              <SkipBack className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Previous word (←)</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              size="lg"
              onClick={toggle}
              disabled={!canPlay && !isPlaying}
              className="h-14 w-14 rounded-full"
            >
              {isPlaying ? (
                <Pause className="h-6 w-6" />
              ) : (
                <Play className="h-6 w-6 ml-1" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>{isPlaying ? 'Pause (Space)' : 'Play (Space)'}</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              onClick={nextWord}
              disabled={currentIndex >= totalWords - 1 || isPlaying}
            >
              <SkipForward className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Next word (→)</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  )
}
