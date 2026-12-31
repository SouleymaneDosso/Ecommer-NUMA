
import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

export default function ScrollToTop() {
  const location = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    const key = `scroll-${location.key}`;

    // Restaurer la position lorsqu'on revient en arrière.
    if (navigationType === "POP") {
      const savedPosition = sessionStorage.getItem(key);

      if (savedPosition !== null) {
        requestAnimationFrame(() => {
          window.scrollTo(0, Number(savedPosition));
        });
      }
    } else {
      // Nouvelle navigation : commencer en haut.
      window.scrollTo(0, 0);
    }

    return () => {
      sessionStorage.setItem(key, String(window.scrollY));
    };
  }, [location.key, location.pathname, navigationType]);

  return null;
}
