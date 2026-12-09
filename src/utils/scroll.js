export function scrollToTop(smooth = true) {
  if (smooth) {
    if (typeof window.scroll === 'function') {
      window.scroll({
        top: 0,
        left: 0,
        behavior: 'smooth'
      });
    } else {
      
      window.scrollTo(0, 0);
    }
  } else {
    // Instant scroll to top
    window.scrollTo(0, 0);
  }
}
