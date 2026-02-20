'use client'

import { useScenes, useSceneActions } from '@/lib/walkthrough-store'
import {
  X,
  GripVertical,
  ChevronUp,
  ChevronDown,
  Clock,
  Move,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { MOTION_LABELS, TRANSITION_LABELS } from '@/lib/types'
import type { CameraMotion, TransitionType } from '@/lib/types'

export function SceneList() {
  const scenes = useScenes()
  const {
    removeScene,
    reorderScenes,
    updateMotion,
    updateDuration,
    updateTransition,
  } = useSceneActions()

  if (scenes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
          <Move className="h-6 w-6 text-muted-foreground" />
        </div>
        <p className="text-sm font-medium text-muted-foreground">
          No scenes yet
        </p>
        <p className="mt-1 text-xs text-muted-foreground/70">
          Upload property photos to start building your walkthrough
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {scenes.map((scene, index) => (
        <div
          key={scene.id}
          className="group relative overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-md"
        >
          <div className="flex gap-3 p-3">
            {/* Thumbnail */}
            <div className="relative h-20 w-28 flex-shrink-0 overflow-hidden rounded-md bg-muted">
              <img
                src={scene.imageUrl}
                alt={scene.label}
                className="h-full w-full object-cover"
              />
              <Badge
                variant="secondary"
                className="absolute bottom-1 left-1 bg-foreground/70 px-1.5 py-0 text-[10px] text-background"
              >
                {index + 1}
              </Badge>
            </div>

            {/* Info */}
            <div className="flex min-w-0 flex-1 flex-col justify-between">
              <div className="flex items-start justify-between gap-2">
                <p className="truncate text-sm font-medium text-foreground">
                  {scene.label}
                </p>
                <div className="flex items-center gap-0.5">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-muted-foreground"
                    disabled={index === 0}
                    onClick={() => reorderScenes(index, index - 1)}
                  >
                    <ChevronUp className="h-3.5 w-3.5" />
                    <span className="sr-only">Move up</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-muted-foreground"
                    disabled={index === scenes.length - 1}
                    onClick={() => reorderScenes(index, index + 1)}
                  >
                    <ChevronDown className="h-3.5 w-3.5" />
                    <span className="sr-only">Move down</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-muted-foreground hover:text-destructive"
                    onClick={() => removeScene(scene.id)}
                  >
                    <X className="h-3.5 w-3.5" />
                    <span className="sr-only">Remove scene</span>
                  </Button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Select
                  value={scene.motion}
                  onValueChange={(v) => updateMotion(scene.id, v as CameraMotion)}
                >
                  <SelectTrigger className="h-7 w-auto gap-1 border-none bg-muted px-2 text-xs">
                    <GripVertical className="h-3 w-3 text-muted-foreground" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(MOTION_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value} className="text-xs">
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={scene.transition}
                  onValueChange={(v) =>
                    updateTransition(scene.id, v as TransitionType)
                  }
                >
                  <SelectTrigger className="h-7 w-auto gap-1 border-none bg-muted px-2 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(TRANSITION_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value} className="text-xs">
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Duration slider */}
          <div className="flex items-center gap-3 border-t border-border/50 bg-muted/30 px-3 py-2">
            <Clock className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" />
            <Slider
              value={[scene.duration]}
              min={2}
              max={15}
              step={0.5}
              onValueChange={([v]) => updateDuration(scene.id, v)}
              className="flex-1"
            />
            <span className="w-8 text-right font-mono text-xs text-muted-foreground">
              {scene.duration}s
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}
