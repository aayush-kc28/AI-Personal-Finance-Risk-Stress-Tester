import { useSyncExternalStore, useCallback } from 'react'
import type { Scene, CameraMotion, TransitionType } from './types'
import { DEFAULT_MOTIONS } from './types'

let scenes: Scene[] = []
let listeners: Array<() => void> = []

function emit() {
  for (const l of listeners) l()
}

function subscribe(listener: () => void) {
  listeners.push(listener)
  return () => {
    listeners = listeners.filter((l) => l !== listener)
  }
}

function getSnapshot() {
  return scenes
}

export function useScenes() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

export function addDemoScenes(demoScenes: Scene[]) {
  scenes = [...scenes, ...demoScenes]
  emit()
}

export function useSceneActions() {
  const addScenes = useCallback((files: File[]) => {
    const newScenes: Scene[] = files.map((file, i) => {
      const motionIndex = (scenes.length + i) % DEFAULT_MOTIONS.length
      return {
        id: crypto.randomUUID(),
        imageUrl: URL.createObjectURL(file),
        fileName: file.name,
        label: file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '),
        duration: 5,
        motion: DEFAULT_MOTIONS[motionIndex],
        transition: 'crossfade' as TransitionType,
        zoom: 1.3,
      }
    })
    scenes = [...scenes, ...newScenes]
    emit()
  }, [])

  const removeScene = useCallback((id: string) => {
    const scene = scenes.find((s) => s.id === id)
    if (scene) URL.revokeObjectURL(scene.imageUrl)
    scenes = scenes.filter((s) => s.id !== id)
    emit()
  }, [])

  const updateScene = useCallback((id: string, updates: Partial<Scene>) => {
    scenes = scenes.map((s) => (s.id === id ? { ...s, ...updates } : s))
    emit()
  }, [])

  const reorderScenes = useCallback((fromIndex: number, toIndex: number) => {
    const updated = [...scenes]
    const [moved] = updated.splice(fromIndex, 1)
    updated.splice(toIndex, 0, moved)
    scenes = updated
    emit()
  }, [])

  const clearAll = useCallback(() => {
    for (const s of scenes) URL.revokeObjectURL(s.imageUrl)
    scenes = []
    emit()
  }, [])

  const updateMotion = useCallback((id: string, motion: CameraMotion) => {
    scenes = scenes.map((s) => (s.id === id ? { ...s, motion } : s))
    emit()
  }, [])

  const updateDuration = useCallback((id: string, duration: number) => {
    scenes = scenes.map((s) => (s.id === id ? { ...s, duration } : s))
    emit()
  }, [])

  const updateTransition = useCallback((id: string, transition: TransitionType) => {
    scenes = scenes.map((s) => (s.id === id ? { ...s, transition } : s))
    emit()
  }, [])

  return {
    addScenes,
    removeScene,
    updateScene,
    reorderScenes,
    clearAll,
    updateMotion,
    updateDuration,
    updateTransition,
  }
}
