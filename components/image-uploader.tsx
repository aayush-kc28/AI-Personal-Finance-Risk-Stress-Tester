'use client'

import { useCallback, useRef, useState } from 'react'
import { Upload, ImagePlus } from 'lucide-react'
import { useSceneActions } from '@/lib/walkthrough-store'
import { toast } from 'sonner'

export function ImageUploader() {
  const { addScenes } = useSceneActions()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isDragOver, setIsDragOver] = useState(false)

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return
      const imageFiles = Array.from(files).filter((f) => f.type.startsWith('image/'))
      if (imageFiles.length === 0) {
        toast.error('Please upload image files only')
        return
      }
      addScenes(imageFiles)
      toast.success(`Added ${imageFiles.length} ${imageFiles.length === 1 ? 'scene' : 'scenes'}`)
    },
    [addScenes]
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragOver(false)
      handleFiles(e.dataTransfer.files)
    },
    [handleFiles]
  )

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }, [])

  return (
    <div
      role="button"
      tabIndex={0}
      className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 transition-all ${
        isDragOver
          ? 'border-primary bg-primary/5'
          : 'border-border hover:border-primary/40 hover:bg-muted/50'
      }`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={() => fileInputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          fileInputRef.current?.click()
        }
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files)
          e.target.value = ''
        }}
      />

      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 transition-colors group-hover:bg-primary/15">
        {isDragOver ? (
          <ImagePlus className="h-7 w-7 text-primary" />
        ) : (
          <Upload className="h-7 w-7 text-primary" />
        )}
      </div>

      <p className="mb-1 text-sm font-medium text-foreground">
        {isDragOver ? 'Drop images here' : 'Upload property photos'}
      </p>
      <p className="text-xs text-muted-foreground">
        Drag and drop or click to browse. JPG, PNG, WebP supported.
      </p>
    </div>
  )
}
