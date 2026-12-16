import { ArcRotateCameraPointersInput } from '@babylonjs/core/Cameras/Inputs/arcRotateCameraPointersInput'
import { PointerTouch } from '@babylonjs/core/Events/pointerEvents'
import { Nullable } from '@babylonjs/core/types'

// Finger travel in pixels after which a two-finger gesture commits to zooming or panning
const decisionDistance = 15

// Two fingers never pan in perfect parallel, so their distance has to change this many times more
// than their centre moves before the gesture counts as a pinch
const pinchBias = 1.5

// Orbit camera pointer input whose two-finger gestures either zoom or pan. Babylon's own either-or
// mode compares single move events against pinchToPanMaxDistance, which a pinch on a phone never
// reaches between two events, so this decides on the movement accumulated since the gesture began
export default class CameraPointersInput extends ArcRotateCameraPointersInput {
   private gesture: 'zoom' | 'pan' | null = null
   private startDistance = 0
   private startX = 0
   private startY = 0

   override onMultiTouch(_pointA: Nullable<PointerTouch>, _pointB: Nullable<PointerTouch>, previousPinchSquaredDistance: number, pinchSquaredDistance: number, previousMultiTouchPanPosition: Nullable<PointerTouch>, multiTouchPanPosition: Nullable<PointerTouch>): void {
      if (multiTouchPanPosition === null) {
         this.gesture = null
         return
      }
      if (previousMultiTouchPanPosition === null) {
         this.gesture = null
         this.startDistance = Math.sqrt(pinchSquaredDistance)
         this.startX = multiTouchPanPosition.x
         this.startY = multiTouchPanPosition.y
         return
      }

      if (this.gesture === null) {
         const distanceChange = Math.abs(Math.sqrt(pinchSquaredDistance) - this.startDistance)
         const centreTravel = Math.hypot(multiTouchPanPosition.x - this.startX, multiTouchPanPosition.y - this.startY)
         if (Math.max(distanceChange, centreTravel) < decisionDistance) {
            return
         }
         this.gesture = (distanceChange > pinchBias * centreTravel) ? 'zoom' : 'pan'
      }

      if (this.gesture === 'zoom') {
         this._computePinchZoom(previousPinchSquaredDistance, pinchSquaredDistance)
      } else {
         this._computeMultiTouchPanning(previousMultiTouchPanPosition, multiTouchPanPosition)
      }
   }
}
