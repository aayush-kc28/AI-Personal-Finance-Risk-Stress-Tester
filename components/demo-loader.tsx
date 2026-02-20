'use client'

import { useCallback, useState } from 'react'
import { Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useScenes, useSceneActions, addDemoScenes } from '@/lib/walkthrough-store'
import type { Scene, TransitionType } from '@/lib/types'
import { toast } from 'sonner'

const DEMO_SCENES: Omit<Scene, 'id'>[] = [
  {
    imageUrl: '/samples/exterior.jpg',
    fileName: 'exterior.jpg',
    label: 'Front Exterior',
    duration: 6,
    motion: 'ken-burns-tl',
    transition: 'crossfade' as TransitionType,
    zoom: 1.35,
  },
  {
    imageUrl: '/samples/living-room.jpg',
    fileName: 'living-room.jpg',
    label: 'Living Room',
    duration: 6,
    motion: 'pan-right',
    transition: 'crossfade' as TransitionType,
    zoom: 1.25,
  },
  {
    imageUrl: '/samples/kitchen.jpg',
    fileName: 'kitchen.jpg',
    label: 'Modern Kitchen',
    duration: 5,
    motion: 'zoom-in',
    transition: 'slide-left' as TransitionType,
    zoom: 1.3,
  },
  {
    imageUrl: '/samples/bedroom.jpg',
    fileName: 'bedroom.jpg',
    label: 'Master Bedroom',
    duration: 6,
    motion: 'ken-burns-br',
    transition: 'crossfade' as TransitionType,
    zoom: 1.35,
  },
]

export function DemoLoader() {
  const scenes = useScenes()
  const { clearAll } = useSceneActions()
  const [isLoading, setIsLoading] = useState(false)

  const loadDemo = useCallback(() => {
    setIsLoading(true)

    if (scenes.length > 0) clearAll()

    const demoWithIds: Scene[] = DEMO_SCENES.map((s) => ({
      ...s,
      id: crypto.randomUUID(),
    }))

    addDemoScenes(demoWithIds)
    toast.success('Demo walkthrough loaded with 4 property scenes')
    setIsLoading(false)
  }, [scenes, clearAll])

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={loadDemo}
      disabled={isLoading}
      className="gap-1.5"
    >
      <Sparkles className="h-3.5 w-3.5" />
      {isLoading ? 'Loading...' : 'Load Demo'}
    </Button>
  )
}
