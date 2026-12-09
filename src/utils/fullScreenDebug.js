/**
 * Utilities for debugging and diagnosing fullscreen issues
 */


export function canRequestFullscreen() {
  const reasons = [];
  const warnings = [];

  // Check if we're in an iframe
  if (window.self !== window.top) {
    reasons.push('Application is running in an iframe');
    warnings.push(
      'Note: Some browsers restrict fullscreen in iframes. The iframe must have the "allowfullscreen" attribute.'
    );
  }

  // Check if fullscreen API is available
  const elem = document.documentElement;
  const hasFullscreenAPI =
    typeof elem.requestFullscreen === 'function' ||
    typeof elem.webkitRequestFullscreen === 'function' ||
    typeof elem.mozRequestFullScreen === 'function' ||
    typeof elem.msRequestFullscreen === 'function';

  if (!hasFullscreenAPI) {
    reasons.push('Fullscreen API is not supported in this browser');
  }

  // Check if document is in fullscreen already
  const isFullscreen =
    document.fullscreenElement !== null ||
    document.webkitFullscreenElement !== null ||
    document.mozFullScreenElement !== null ||
    document.msFullscreenElement !== null;

  if (isFullscreen) {
    warnings.push('Document is already in fullscreen mode');
  }

  // Check browser type (just for info, not for enabling/disabling)
  const userAgent = navigator.userAgent.toLowerCase();
  if (userAgent.includes('firefox')) {
    // Firefox specific checks
  } else if (userAgent.includes('chrome') || userAgent.includes('chromium')) {
    // Chrome specific checks
  } else if (userAgent.includes('safari')) {
    // Safari specific checks
  }

  return {
    canRequest: hasFullscreenAPI && window.self === window.top,
    reasons,
    warnings,
  };
}

export function debugFullscreenStatus() {
  console.group('[Fullscreen Debug Info]');
  console.log('Browser:', navigator.userAgent);
  console.log('Fullscreen element:', document.fullscreenElement);
  console.log('Current URL:', window.location.href);
  console.log('Is iframe:', window.self !== window.top);

  const check = canRequestFullscreen();
  console.log('Can request fullscreen:', check.canRequest);
  if (check.reasons.length > 0) {
    console.warn('Fullscreen limitations:', check.reasons);
  }
  if (check.warnings.length > 0) {
    console.warn('Fullscreen warnings:', check.warnings);
  }
  console.groupEnd();
}