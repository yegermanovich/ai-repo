export {
  layerReducer,
  resetLayer,
  setActiveLayer,
  setParam,
  setVisible,
  toggleVisible,
} from './model/slice'
export {
  LAYER_DEFINITION_BY_TYPE,
  LAYER_DEFINITIONS,
} from './model/definitions'
export { LAYER_TYPES } from './model/types'
export type { LayerDefinition, LayerParamDef, LayerType } from './model/types'
export { computeElevations, LAYER_WORK_ELEVATION } from './lib/elevations'
export type { Elevations } from './lib/elevations'
export { generateRafters, generateRoof, generateSlab } from './lib/generators'
export type { RoofGeometry } from './lib/generators'
export type { BoxSpec, TriangleSpec } from './lib/types'
