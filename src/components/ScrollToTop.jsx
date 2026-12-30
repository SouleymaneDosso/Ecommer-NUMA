
import { useLayoutEffect, useRef } from "react";
import {
  useLocation,
  useNavigationType,
} from "react-router-dom";

const positions = new Map();

export default function ScrollToTop() {
  const location = useLocation();
  const navigationType = useNavigationType();

  const currentKey = useRef(location.key);

  useLayoutEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    const savePosition = () => {
      positions.set(currentKey.current, window.scrollY);
    };

    // Sauvegarder la position avant de quitter la page
    window.addEventListener("pagehide", savePosition);

    return () => {
      savePosition();
      window.removeEventListener("pagehide", savePosition);
    };
  }, []);

  useLayoutEffect(() => {
    currentKey.current = location.key;

    if (navigationType === "POP") {
      // Retour ou suivant : retrouver la position précédente
      const savedPosition = positions.get(location.key) ?? 0;

      requestAnimationFrame(() => {
        window.scrollTo({
          top: savedPosition,
          left: 0,
          behavior: "instant",
        });
      });
    } else {
      // Nouvelle navigation : toujours commencer en haut
      positions.set(location.key, 0);

      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant",
      });

      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }, [location.key, navigationType]);

  return null;
}
