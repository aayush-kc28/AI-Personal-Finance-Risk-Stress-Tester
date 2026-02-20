'use client'

import { Video, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DemoLoader } from '@/components/demo-loader'
import { useScenes, useSceneActions } from '@/lib/walkthrough-store'

export function AppHeader() {
  const scenes = useScenes()
  const { clearAll } = useSceneActions()
  const totalDuration = scenes.reduce((sum, s) => sum + s.duration, 0)

  return (
    <header className="flex items-center justify-between border-b border-border px-6 py-4">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
          <Video className="h-5 w-5 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-foreground">WalkView</h1>
          <p className="text-xs text-muted-foreground">Virtual Walkthrough Generator</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <DemoLoader />
        {scenes.length > 0 && (
          <>
            <div className="hidden items-center gap-4 text-sm text-muted-foreground sm:flex">
              <span>
                <span className="font-medium text-foreground">{scenes.length}</span>{' '}
                {scenes.length === 1 ? 'scene' : 'scenes'}
              </span>
              <span className="h-4 w-px bg-border" />
              <span>
                <span className="font-medium text-foreground">{totalDuration}s</span> total
              </span>
            </div>
            <Button variant="ghost" size="sm" onClick={clearAll} className="text-destructive hover:text-destructive">
              <Trash2 className="mr-1.5 h-4 w-4" />
              Clear All
            </Button>
          </>
        )}
      </div>
    </header>
  )
}
