/// <reference types="astro/client" />

interface Window {
  /** Safari before 14.1 */
  webkitAudioContext?: typeof AudioContext;
}
