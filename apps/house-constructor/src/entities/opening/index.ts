export {
  addOpening,
  openingReducer,
  removeOpening,
  selectOpening,
  updateOpening,
} from './model/slice'
export { DEFAULT_OPENING_DIMS, OPENING_TYPES, WALL_LABELS } from './model/types'
export type { Opening, OpeningType, WallIndex } from './model/types'
export { wallFrame, wallLength, worldToWallLocal } from './lib/walls'
export type { WallFrame } from './lib/walls'
export { generateWalls } from './lib/wallsGeometry'
export type { OpeningVisual, WallsGeometry } from './lib/wallsGeometry'
