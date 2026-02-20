export type CameraMotion =
  | 'pan-left'
  | 'pan-right'
  | 'zoom-in'
  | 'zoom-out'
  | 'pan-up'
  | 'pan-down'
  | 'ken-burns-tl'
  | 'ken-burns-tr'
  | 'ken-burns-bl'
  | 'ken-burns-br'

export type TransitionType = 'crossfade' | 'slide-left' | 'slide-up' | 'zoom-fade'

export interface Scene {
  id: string
  imageUrl: string
  fileName: string
  label: string
  duration: number // seconds
  motion: CameraMotion
  transition: TransitionType
  zoom: number // 1.0 - 1.6
}

export interface WalkthroughProject {
  id: string
  name: string
  scenes: Scene[]
  createdAt: number
}

export const MOTION_LABELS: Record<CameraMotion, string> = {
  'pan-left': 'Pan Left',
  'pan-right': 'Pan Right',
  'zoom-in': 'Zoom In',
  'zoom-out': 'Zoom Out',
  'pan-up': 'Pan Up',
  'pan-down': 'Pan Down',
  'ken-burns-tl': 'Ken Burns (Top-Left)',
  'ken-burns-tr': 'Ken Burns (Top-Right)',
  'ken-burns-bl': 'Ken Burns (Bottom-Left)',
  'ken-burns-br': 'Ken Burns (Bottom-Right)',
}

export const TRANSITION_LABELS: Record<TransitionType, string> = {
  crossfade: 'Crossfade',
  'slide-left': 'Slide Left',
  'slide-up': 'Slide Up',
  'zoom-fade': 'Zoom Fade',
}

export const DEFAULT_MOTIONS: CameraMotion[] = [
  'ken-burns-tl',
  'pan-right',
  'zoom-in',
  'ken-burns-br',
  'pan-left',
  'ken-burns-tr',
  'zoom-out',
  'pan-up',
]
