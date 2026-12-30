import { useLayoutEffect, useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

// Stockage des positions de scroll par page
const scrollPositions = new Map();

export default function ScrollToTop() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const currentKey = useRef(location.key);

  // Enregistrer continuellement la position de la page actuelle
  useEffect(() => {
    const saveScrollPosition = () => {
      scrollPositions.set(currentKey.current, window.scrollY);
    };

    window.addEventListener("scroll", saveScrollPosition, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", saveScrollPosition);
    };
  }, []);

  useLayoutEffect(() => {
    // Mémoriser la nouvelle page active
    currentKey.current = location.key;

    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    if (navigationType === "POP") {
      // Retour ou navigation avant : restaurer l'ancienne position
      const savedPosition = scrollPositions.get(location.key) ?? 0;

      requestAnimationFrame(() => {
        window.scrollTo({
          top: savedPosition,
          left: 0,
          behavior: "instant",
        });
      });
    } else {
      // Nouvelle navigation : commencer en haut
      scrollPositions.set(location.key, 0);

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