import { Hands } from '@mediapipe/hands';
import { Camera } from '@mediapipe/camera_utils';

export default class SignRecognitionService {
  constructor(videoElement, onSignDetected) {
    this.videoElement = videoElement;
    this.onSignDetected = onSignDetected;
    this.hands = null;
    this.camera = null;
    this.isRunning = false;
    this.lastDetectedSign = null;
    this.lastDetectedTime = 0;
    
    this.initMediaPipe();
  }

  initMediaPipe() {
    this.hands = new Hands({
      locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
      }
    });

    this.hands.setOptions({
      maxNumHands: 2,
      modelComplexity: 1,
      minDetectionConfidence: 0.7,
      minTrackingConfidence: 0.7
    });

    this.hands.onResults(this.onResults.bind(this));
  }

  start() {
    if (!this.isRunning && this.videoElement) {
      this.isRunning = true;
      this.camera = new Camera(this.videoElement, {
        onFrame: async () => {
          if (this.isRunning && this.videoElement.readyState >= 2) {
            await this.hands.send({image: this.videoElement});
          }
        },
        width: 640,
        height: 480
      });
      this.camera.start();
    }
  }

  stop() {
    this.isRunning = false;
    if (this.camera) {
      this.camera.stop();
    }
  }

  onResults(results) {
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      // Basic gesture classification logic
      const sign = this.classifyGesture(results.multiHandLandmarks[0]);
      
      if (sign) {
        const now = Date.now();
        // Debounce: only trigger if different sign, or after 2 seconds
        if (sign !== this.lastDetectedSign || (now - this.lastDetectedTime > 2000)) {
          this.lastDetectedSign = sign;
          this.lastDetectedTime = now;
          if (this.onSignDetected) {
            this.onSignDetected(sign);
          }
        }
      }
    }
  }

  classifyGesture(landmarks) {
    // Very basic placeholder logic for a few signs based on y-coordinates
    // Thumb: 4, Index: 8, Middle: 12, Ring: 16, Pinky: 20
    const thumbTip = landmarks[4];
    const indexTip = landmarks[8];
    const middleTip = landmarks[12];
    const ringTip = landmarks[16];
    const pinkyTip = landmarks[20];

    // Check if fingers are raised (y is smaller when higher)
    const isIndexRaised = indexTip.y < landmarks[6].y;
    const isMiddleRaised = middleTip.y < landmarks[10].y;
    const isRingRaised = ringTip.y < landmarks[14].y;
    const isPinkyRaised = pinkyTip.y < landmarks[18].y;

    // "Hello" or "Stop" (all fingers open)
    if (isIndexRaised && isMiddleRaised && isRingRaised && isPinkyRaised) {
      return "Hello";
    }
    
    // "Yes" (fist)
    if (!isIndexRaised && !isMiddleRaised && !isRingRaised && !isPinkyRaised && thumbTip.y > indexTip.y) {
      return "Yes";
    }

    // "No" (index and middle fingers open, ring and pinky closed)
    if (isIndexRaised && isMiddleRaised && !isRingRaised && !isPinkyRaised) {
      return "No";
    }

    // Thumbs up (simplified)
    if (!isIndexRaised && !isMiddleRaised && !isRingRaised && !isPinkyRaised && thumbTip.y < indexTip.y) {
      return "Good";
    }

    return null;
  }
}
