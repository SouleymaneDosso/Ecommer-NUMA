
import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

const ScrollToTop = () => {
  const location = useLocation();

  useLayoutEffect(() => {
    // Désactiver la restauration automatique du navigateur
    window.history.scrollRestoration = "manual";

    // Remonter immédiatement la page
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    // Sécuriser le repositionnement après le rendu React
    const frame = requestAnimationFrame(() => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    });

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [location.key]);

  return null;
};

export default ScrollToTop;
