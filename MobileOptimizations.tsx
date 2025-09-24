import React, { useEffect } from 'react';

// This component handles mobile-specific optimizations
export function MobileOptimizations() {
  useEffect(() => {
    // Prevent zoom on double-tap for better UX
    let lastTouchEnd = 0;
    const preventZoom = (e: TouchEvent) => {
      const now = new Date().getTime();
      if (now - lastTouchEnd <= 300) {
        e.preventDefault();
      }
      lastTouchEnd = now;
    };

    document.addEventListener('touchend', preventZoom, false);

    // Handle viewport height for mobile browsers (address bar)
    const setVH = () => {
      const vh = window.innerHeight * 0.01;
      document.documentElement.style.setProperty('--vh', `${vh}px`);
    };

    setVH();
    window.addEventListener('resize', setVH);
    window.addEventListener('orientationchange', setVH);

    // Add mobile-specific classes
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    if (isMobile) {
      document.body.classList.add('mobile-device');
    }

    // Handle touch feedback
    const addTouchClass = (e: TouchEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'BUTTON' || target.closest('button')) {
        target.classList.add('touch-active');
      }
    };

    const removeTouchClass = (e: TouchEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'BUTTON' || target.closest('button')) {
        setTimeout(() => {
          target.classList.remove('touch-active');
        }, 150);
      }
    };

    document.addEventListener('touchstart', addTouchClass);
    document.addEventListener('touchend', removeTouchClass);

    return () => {
      document.removeEventListener('touchend', preventZoom);
      window.removeEventListener('resize', setVH);
      window.removeEventListener('orientationchange', setVH);
      document.removeEventListener('touchstart', addTouchClass);
      document.removeEventListener('touchend', removeTouchClass);
    };
  }, []);

  return null;
}

// CSS-in-JS styles for mobile optimizations
export const mobileStyles = `
  /* Mobile viewport fix */
  .mobile-device {
    height: calc(var(--vh, 1vh) * 100);
  }

  /* Touch feedback */
  .touch-active {
    transform: scale(0.95);
    transition: transform 0.1s ease;
  }

  /* Improve touch targets */
  @media (max-width: 768px) {
    button, a, [role="button"] {
      min-height: 44px;
      min-width: 44px;
    }

    /* Better scroll behavior */
    * {
      -webkit-overflow-scrolling: touch;
    }

    /* Prevent horizontal scroll */
    body {
      overflow-x: hidden;
    }

    /* Optimize font rendering on mobile */
    body {
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }

    /* Better focus states for mobile */
    button:focus, input:focus, textarea:focus, select:focus {
      outline: 2px solid #2563eb;
      outline-offset: 2px;
    }

    /* Improve input fields on mobile */
    input, textarea, select {
      font-size: 16px; /* Prevents zoom on iOS */
    }
  }

  /* Safe area support for notched devices */
  @supports (padding: max(0px)) {
    .safe-area-top {
      padding-top: max(1rem, env(safe-area-inset-top));
    }
    
    .safe-area-bottom {
      padding-bottom: max(1rem, env(safe-area-inset-bottom));
    }
    
    .safe-area-left {
      padding-left: max(1rem, env(safe-area-inset-left));
    }
    
    .safe-area-right {
      padding-right: max(1rem, env(safe-area-inset-right));
    }
  }
`;