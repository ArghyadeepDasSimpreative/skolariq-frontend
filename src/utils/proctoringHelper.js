export function setupWindowAndFullscreenListeners({
  onWindowBlur,
  onWindowFocus,
  onVisibilityChange,
  onFullscreenChange,
  onCopy,
  onCut,
  onPaste,
  // New: optional camera / mic callbacks (to be triggered by the component)
  onCameraOn,
  onCameraOff,
  onMicOn,
  onMicOff,
} = {}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => { };
  }

  const handleBlur = (event) => {
    if (typeof onWindowBlur === 'function') onWindowBlur(event);
  };

  const handleFocus = (event) => {
    if (typeof onWindowFocus === 'function') onWindowFocus(event);
  };

  const handleVisibilityChange = (event) => {
    if (typeof onVisibilityChange === 'function') {
      onVisibilityChange(document.visibilityState, event);
    }
  };

  const isFullscreenActive = () =>
    document.fullscreenElement != null ||
    document.webkitFullscreenElement != null ||
    document.mozFullScreenElement != null ||
    document.msFullscreenElement != null;

  const handleFullscreenChange = (event) => {
    if (typeof onFullscreenChange === 'function') {
      onFullscreenChange(isFullscreenActive(), event);
    }
  };

  const handleCopy = (event) => {
    console.log('copy event detected in proctoringHelper');
    if (typeof onCopy === 'function') {
      let text = '';
      if (event.clipboardData) {
        text = event.clipboardData.getData('text/plain') || '';
      }
      onCopy(text, event);
    }
  };

  const handleCut = (event) => {
    if (typeof onCut === 'function') {
      let text = '';
      if (event.clipboardData) {
        text = event.clipboardData.getData('text/plain') || '';
      }
      onCut(text, event);
    }
  };

  const handlePaste = (event) => {
    console.log('paste event detected in proctoringHelper');
    if (typeof onPaste === 'function') {
      let text = '';
      if (event.clipboardData) {
        text = event.clipboardData.getData('text/plain') || '';
      }
      onPaste(text, event);
    }
  };

  // Window / visibility / fullscreen — unchanged
  window.addEventListener('blur', handleBlur);
  window.addEventListener('focus', handleFocus);
  document.addEventListener('visibilitychange', handleVisibilityChange);

  document.addEventListener('fullscreenchange', handleFullscreenChange);
  document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
  document.addEventListener('mozfullscreenchange', handleFullscreenChange);
  document.addEventListener('MSFullscreenChange', handleFullscreenChange);

  // Clipboard — all three on window capture phase so they fire before
  // any child element (CodeMirror / Monaco / textarea) can swallow them
  window.addEventListener('copy', handleCopy, true);
  window.addEventListener('cut', handleCut, true);
  window.addEventListener('paste', handlePaste, true);

  // Backward-compatible cleanup function
  const cleanup = () => {
    window.removeEventListener('blur', handleBlur);
    window.removeEventListener('focus', handleFocus);
    document.removeEventListener('visibilitychange', handleVisibilityChange);

    document.removeEventListener('fullscreenchange', handleFullscreenChange);
    document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
    document.removeEventListener('MSFullscreenChange', handleFullscreenChange);

    // Must pass the same capture flag used during addEventListener
    window.removeEventListener('copy', handleCopy, true);
    window.removeEventListener('cut', handleCut, true);
    window.removeEventListener('paste', handlePaste, true);
  };

  // Expose small helper methods for camera/mic that the component can call
  cleanup.cameraOn = (info) => {
    console.log('cameraOn event triggered in proctoringHelper with info:', info);
    if (typeof onCameraOn === 'function') onCameraOn(info || {});
  };

  cleanup.cameraOff = (info) => {
    if (typeof onCameraOff === 'function') onCameraOff(info || {});
  };

  cleanup.micOn = (info) => {
    if (typeof onMicOn === 'function') onMicOn(info || {});
  };

  cleanup.micOff = (info) => {
    if (typeof onMicOff === 'function') onMicOff(info || {});
  };

  return cleanup;
}