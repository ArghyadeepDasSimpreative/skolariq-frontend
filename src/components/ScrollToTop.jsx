// ScrollToTop.jsx
import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' }); // can also try 'auto' instead of 'instant'
  }, [pathname]);

  return null;
};

export default ScrollToTop;
