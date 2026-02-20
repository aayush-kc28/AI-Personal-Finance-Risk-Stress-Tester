'use client'

import { useRef, useEffect, useState, useCallback } from 'react'
import { Play, Pause, SkipBack, SkipForward, Maximize2, Minimize2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useScenes } from '@/lib/walkthrough-store'
import type { Scene, CameraMotion } from '@/lib/types'

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function getMotionTransform(
  motion: CameraMotion,
  progress: number,
  zoom: number
): { scale: number; translateX: number; translateY: number } {
  const p = easeInOutCubic(progress)
  const maxPan = 8

  switch (motion) {
    case 'pan-left':
      return { scale: zoom, translateX: maxPan * (1 - p), translateY: 0 }
    case 'pan-right':
      return { scale: zoom, translateX: -maxPan * (1 - p), translateY: 0 }
    case 'pan-up':
      return { scale: zoom, translateX: 0, translateY: maxPan * (1 - p) }
    case 'pan-down':
      return { scale: zoom, translateX: 0, translateY: -maxPan * (1 - p) }
    case 'zoom-in':
      return { scale: 1 + (zoom - 1) * p, translateX: 0, translateY: 0 }
    case 'zoom-out':
      return { scale: zoom - (zoom - 1) * p, translateX: 0, translateY: 0 }
    case 'ken-burns-tl':
      return {
        scale: 1 + (zoom - 1) * p,
        translateX: maxPan * 0.5 * (1 - p),
        translateY: maxPan * 0.5 * (1 - p),
      }
    case 'ken-burns-tr':
      return {
        scale: 1 + (zoom - 1) * p,
        translateX: -maxPan * 0.5 * (1 - p),
        translateY: maxPan * 0.5 * (1 - p),
      }
    case 'ken-burns-bl':
      return {
        scale: 1 + (zoom - 1) * p,
        translateX: maxPan * 0.5 * (1 - p),
        translateY: -maxPan * 0.5 * (1 - p),
      }
    case 'ken-burns-br':
      return {
        scale: 1 + (zoom - 1) * p,
        translateX: -maxPan * 0.5 * (1 - p),
        translateY: -maxPan * 0.5 * (1 - p),
      }
    default:
      return { scale: zoom, translateX: 0, translateY: 0 }
  }
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasWidth: number,
  canvasHeight: number,
  scale: number,
  translateX: number,
  translateY: number,
  opacity: number
) {
  ctx.save()
  ctx.globalAlpha = opacity

  const imgRatio = img.width / img.height
  const canvasRatio = canvasWidth / canvasHeight
  let drawWidth: number, drawHeight: number

  if (imgRatio > canvasRatio) {
    drawHeight = canvasHeight * scale
    drawWidth = drawHeight * imgRatio
  } else {
    drawWidth = canvasWidth * scale
    drawHeight = drawWidth / imgRatio
  }

  const x = (canvasWidth - drawWidth) / 2 + translateX * (drawWidth / 100)
  const y = (canvasHeight - drawHeight) / 2 + translateY * (drawHeight / 100)

  ctx.drawImage(img, x, y, drawWidth, drawHeight)
  ctx.restore()
}

export function WalkthroughPlayer() {
  const scenes = useScenes()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const animFrameRef = useRef<number>(0)
  const startTimeRef = useRef<number>(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentSceneIndex, setCurrentSceneIndex] = useState(0)
  const [progress, setProgress] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const loadedImagesRef = useRef<Map<string, HTMLImageElement>>(new Map())
  const isPlayingRef = useRef(false)

  // Preload images
  useEffect(() => {
    const map = loadedImagesRef.current
    for (const scene of scenes) {
      if (!map.has(scene.id)) {
        const img = new Image()
        img.crossOrigin = 'anonymous'
        img.src = scene.imageUrl
        map.set(scene.id, img)
      }
    }
    // Clean removed
    for (const key of map.keys()) {
      if (!scenes.find((s) => s.id === key)) {
        map.delete(key)
      }
    }
  }, [scenes])

  const totalDuration = scenes.reduce((sum, s) => sum + s.duration, 0)

  const getSceneAtTime = useCallback(
    (time: number): { scene: Scene; sceneProgress: number; index: number } | null => {
      if (scenes.length === 0) return null
      let accumulated = 0
      for (let i = 0; i < scenes.length; i++) {
        const scene = scenes[i]
        if (time < accumulated + scene.duration) {
          return {
            scene,
            sceneProgress: (time - accumulated) / scene.duration,
            index: i,
          }
        }
        accumulated += scene.duration
      }
      const lastScene = scenes[scenes.length - 1]
      return { scene: lastScene, sceneProgress: 1, index: scenes.length - 1 }
    },
    [scenes]
  )

  const renderFrame = useCallback(
    (currentTime: number) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const w = canvas.width
      const h = canvas.height

      ctx.clearRect(0, 0, w, h)

      // Draw dark background
      ctx.fillStyle = '#0a0a0f'
      ctx.fillRect(0, 0, w, h)

      const elapsed = (currentTime - startTimeRef.current) / 1000
      const result = getSceneAtTime(elapsed)
      if (!result) return

      const { scene, sceneProgress, index } = result
      setCurrentSceneIndex(index)
      setProgress(elapsed / totalDuration)

      const img = loadedImagesRef.current.get(scene.id)

      if (img && img.complete && img.naturalWidth > 0) {
        const { scale, translateX, translateY } = getMotionTransform(
          scene.motion,
          sceneProgress,
          scene.zoom
        )

        // Transition: fade at beginning and end
        const transitionDuration = 0.6 // seconds
        const fadeIn =
          sceneProgress < transitionDuration / scene.duration
            ? sceneProgress / (transitionDuration / scene.duration)
            : 1
        const fadeOut =
          sceneProgress > 1 - transitionDuration / scene.duration
            ? (1 - sceneProgress) / (transitionDuration / scene.duration)
            : 1
        const opacity = Math.min(fadeIn, fadeOut, 1)

        drawImageCover(ctx, img, w, h, scale, translateX, translateY, opacity)
      }

      // Draw scene indicator overlay at bottom
      const barHeight = 3
      const barY = h - barHeight
      ctx.fillStyle = 'rgba(255,255,255,0.15)'
      ctx.fillRect(0, barY, w, barHeight)
      ctx.fillStyle = 'rgba(255,255,255,0.7)'
      ctx.fillRect(0, barY, w * (elapsed / totalDuration), barHeight)

      if (elapsed >= totalDuration) {
        setIsPlaying(false)
        isPlayingRef.current = false
        setProgress(1)
        return
      }

      if (isPlayingRef.current) {
        animFrameRef.current = requestAnimationFrame((ts) => renderFrame(ts))
      }
    },
    [getSceneAtTime, totalDuration]
  )

  const drawStaticFrame = useCallback(
    (sceneIdx: number) => {
      const canvas = canvasRef.current
      if (!canvas || scenes.length === 0) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const w = canvas.width
      const h = canvas.height
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = '#0a0a0f'
      ctx.fillRect(0, 0, w, h)

      const scene = scenes[sceneIdx]
      if (!scene) return
      const img = loadedImagesRef.current.get(scene.id)
      if (img && img.complete && img.naturalWidth > 0) {
        drawImageCover(ctx, img, w, h, 1, 0, 0, 1)
      } else if (img) {
        img.onload = () => drawStaticFrame(sceneIdx)
      }
    },
    [scenes]
  )

  // Draw first frame when not playing
  useEffect(() => {
    if (!isPlaying && scenes.length > 0) {
      const idx = Math.min(currentSceneIndex, scenes.length - 1)
      // small delay to let images load
      const t = setTimeout(() => drawStaticFrame(idx), 100)
      return () => clearTimeout(t)
    }
  }, [isPlaying, scenes, currentSceneIndex, drawStaticFrame])

  // Resize canvas
  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const observer = new ResizeObserver(() => {
      const rect = container.getBoundingClientRect()
      canvas.width = rect.width * window.devicePixelRatio
      canvas.height = rect.height * window.devicePixelRatio
      canvas.style.width = `${rect.width}px`
      canvas.style.height = `${rect.height}px`
      if (!isPlayingRef.current && scenes.length > 0) {
        drawStaticFrame(currentSceneIndex)
      }
    })
    observer.observe(container)
    return () => observer.disconnect()
  }, [scenes, currentSceneIndex, drawStaticFrame])

  const handlePlay = useCallback(() => {
    if (scenes.length === 0) return
    if (isPlaying) {
      setIsPlaying(false)
      isPlayingRef.current = false
      cancelAnimationFrame(animFrameRef.current)
      return
    }

    setIsPlaying(true)
    isPlayingRef.current = true

    // If at the end, restart
    const startOffset = progress >= 1 ? 0 : progress * totalDuration
    if (progress >= 1) {
      setCurrentSceneIndex(0)
      setProgress(0)
    }

    startTimeRef.current = performance.now() - startOffset * 1000
    animFrameRef.current = requestAnimationFrame((ts) => renderFrame(ts))
  }, [scenes, isPlaying, progress, totalDuration, renderFrame])

  const handlePrev = useCallback(() => {
    if (scenes.length === 0) return
    const idx = Math.max(0, currentSceneIndex - 1)
    setCurrentSceneIndex(idx)
    // Calculate offset
    let elapsed = 0
    for (let i = 0; i < idx; i++) elapsed += scenes[i].duration
    setProgress(elapsed / totalDuration)
    if (!isPlaying) drawStaticFrame(idx)
  }, [scenes, currentSceneIndex, totalDuration, isPlaying, drawStaticFrame])

  const handleNext = useCallback(() => {
    if (scenes.length === 0) return
    const idx = Math.min(scenes.length - 1, currentSceneIndex + 1)
    setCurrentSceneIndex(idx)
    let elapsed = 0
    for (let i = 0; i < idx; i++) elapsed += scenes[i].duration
    setProgress(elapsed / totalDuration)
    if (!isPlaying) drawStaticFrame(idx)
  }, [scenes, currentSceneIndex, totalDuration, isPlaying, drawStaticFrame])

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current
    if (!el) return
    if (!document.fullscreenElement) {
      el.requestFullscreen()
      setIsFullscreen(true)
    } else {
      document.exitFullscreen()
      setIsFullscreen(false)
    }
  }, [])

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', handler)
    return () => document.removeEventListener('fullscreenchange', handler)
  }, [])

  // Empty state
  if (scenes.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center rounded-xl border border-border bg-card text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
          <Play className="h-7 w-7 text-muted-foreground" />
        </div>
        <p className="mt-4 text-sm font-medium text-foreground">
          Preview your walkthrough
        </p>
        <p className="mt-1 max-w-xs text-xs text-muted-foreground">
          Add property photos using the panel on the left to start generating
          your virtual walkthrough.
        </p>
      </div>
    )
  }

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = Math.floor(seconds % 60)
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-foreground/[0.03]">
      {/* Canvas */}
      <div
        ref={containerRef}
        className="relative flex-1 cursor-pointer bg-foreground/5"
        onClick={handlePlay}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === ' ') {
            e.preventDefault()
            handlePlay()
          }
        }}
        aria-label={isPlaying ? 'Pause walkthrough' : 'Play walkthrough'}
      >
        <canvas ref={canvasRef} className="block h-full w-full" />

        {/* Play overlay when paused */}
        {!isPlaying && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-foreground/60 backdrop-blur-sm">
              <Play className="ml-1 h-7 w-7 text-background" />
            </div>
          </div>
        )}

        {/* Scene label overlay */}
        <div className="pointer-events-none absolute left-4 top-4">
          <div className="rounded-md bg-foreground/50 px-2.5 py-1 backdrop-blur-sm">
            <span className="text-xs font-medium text-background">
              {scenes[currentSceneIndex]?.label || 'Scene'}
            </span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3 border-t border-border bg-card px-4 py-2.5">
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handlePrev}>
          <SkipBack className="h-4 w-4" />
          <span className="sr-only">Previous scene</span>
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={handlePlay}
        >
          {isPlaying ? (
            <Pause className="h-4 w-4" />
          ) : (
            <Play className="ml-0.5 h-4 w-4" />
          )}
          <span className="sr-only">{isPlaying ? 'Pause' : 'Play'}</span>
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleNext}>
          <SkipForward className="h-4 w-4" />
          <span className="sr-only">Next scene</span>
        </Button>

        {/* Progress */}
        <div className="flex flex-1 items-center gap-2">
          <span className="w-10 text-right font-mono text-xs text-muted-foreground">
            {formatTime(progress * totalDuration)}
          </span>
          <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-primary transition-[width] duration-100"
              style={{ width: `${progress * 100}%` }}
            />
            {/* Scene markers */}
            {scenes.reduce(
              (acc: { markers: React.ReactNode[]; elapsed: number }, scene, i) => {
                if (i === scenes.length - 1) return acc
                const pos = (acc.elapsed + scene.duration) / totalDuration
                acc.markers.push(
                  <div
                    key={scene.id}
                    className="absolute top-0 h-full w-px bg-foreground/20"
                    style={{ left: `${pos * 100}%` }}
                  />
                )
                acc.elapsed += scene.duration
                return acc
              },
              { markers: [], elapsed: 0 }
            ).markers}
          </div>
          <span className="w-10 font-mono text-xs text-muted-foreground">
            {formatTime(totalDuration)}
          </span>
        </div>

        <span className="hidden text-xs text-muted-foreground sm:block">
          {currentSceneIndex + 1}/{scenes.length}
        </span>

        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={toggleFullscreen}
        >
          {isFullscreen ? (
            <Minimize2 className="h-4 w-4" />
          ) : (
            <Maximize2 className="h-4 w-4" />
          )}
          <span className="sr-only">
            {isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          </span>
        </Button>
      </div>
    </div>
  )
}
