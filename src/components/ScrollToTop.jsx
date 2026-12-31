
import { useLayoutEffect, useRef } from "react";
import {
  useLocation,
  useNavigationType,
} from "react-router-dom";

const STORAGE_KEY = "numa_scroll_positions";

function readPositions() {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

function savePosition(key, y) {
  try {
    const positions = readPositions();
    positions[key] = y;
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(positions));
  } catch (error) {
    console.error("Erreur sauvegarde scroll :", error);
  }
}

export default function ScrollToTop() {
  const location = useLocation();
  const navigationType = useNavigationType();

  const currentKey = useRef(null);

  // Désactiver la restauration native du navigateur.
  useLayoutEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  // Enregistrer continuellement la position de la page active.
  useLayoutEffect(() => {
    const handleScroll = () => {
      if (currentKey.current) {
        savePosition(currentKey.current, window.scrollY);
      }
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Gérer les changements de page.
  useLayoutEffect(() => {
    const newKey = location.key;

    // Éviter une seconde exécution inutile en StrictMode.
    if (currentKey.current === newKey) return;

    // Sauvegarder la page que l'on quitte.
    if (currentKey.current) {
      savePosition(currentKey.current, window.scrollY);
    }

    currentKey.current = newKey;

    if (navigationType === "POP") {
      const positions = readPositions();
      const savedY = positions[newKey] ?? 0;

      window.scrollTo({
        top: savedY,
        left: 0,
        behavior: "auto",
      });
    } else {
      // PUSH et REPLACE : nouvelle page en haut.
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant",
      });

      savePosition(newKey, 0);
    }
  }, [location.key, navigationType]);

  return null;
}
