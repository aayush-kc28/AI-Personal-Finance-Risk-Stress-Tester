'use client'

import { AppHeader } from '@/components/app-header'
import { ImageUploader } from '@/components/image-uploader'
import { SceneList } from '@/components/scene-list'
import { WalkthroughPlayer } from '@/components/walkthrough-player'
import { useScenes } from '@/lib/walkthrough-store'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import {
  Camera,
  Clapperboard,
  Layers,
  Timer,
} from 'lucide-react'

function QuickStat({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-lg bg-muted/50 px-3 py-2">
      <Icon className="h-4 w-4 text-primary" />
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-semibold text-foreground">{value}</p>
      </div>
    </div>
  )
}

export function WalkthroughDashboard() {
  const scenes = useScenes()
  const totalDuration = scenes.reduce((sum, s) => sum + s.duration, 0)
  const uniqueMotions = new Set(scenes.map((s) => s.motion)).size

  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = Math.floor(seconds % 60)
    return m > 0 ? `${m}m ${s}s` : `${s}s`
  }

  return (
    <div className="flex h-screen flex-col bg-background">
      <AppHeader />

      <div className="flex flex-1 overflow-hidden">
        {/* Left sidebar - Scene manager */}
        <aside className="flex w-full flex-col border-r border-border md:w-96 lg:w-[420px]">
          {/* Quick stats */}
          {scenes.length > 0 && (
            <div className="grid grid-cols-2 gap-2 border-b border-border p-4">
              <QuickStat icon={Camera} label="Scenes" value={String(scenes.length)} />
              <QuickStat icon={Timer} label="Duration" value={formatDuration(totalDuration)} />
              <QuickStat icon={Clapperboard} label="Motions" value={String(uniqueMotions)} />
              <QuickStat icon={Layers} label="Transitions" value={String(scenes.length > 0 ? scenes.length - 1 : 0)} />
            </div>
          )}

          <div className="p-4 pb-2">
            <ImageUploader />
          </div>

          <Separator />

          <ScrollArea className="flex-1">
            <div className="p-4">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-foreground">
                  Scene Timeline
                </h2>
                {scenes.length > 0 && (
                  <span className="text-xs text-muted-foreground">
                    Drag to reorder
                  </span>
                )}
              </div>
              <SceneList />
            </div>
          </ScrollArea>
        </aside>

        {/* Main content - Player */}
        <main className="hidden flex-1 p-4 md:block">
          <WalkthroughPlayer />
        </main>
      </div>

      {/* Mobile player (below sidebar on small screens) */}
      <div className="block border-t border-border md:hidden">
        <div className="h-64">
          <WalkthroughPlayer />
        </div>
      </div>
    </div>
  )
}
