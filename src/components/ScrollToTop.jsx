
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
  if (!key) return;

  try {
    const positions = readPositions();
    positions[key] = y;
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(positions));
  } catch (error) {
    console.warn("Erreur sauvegarde scroll :", error);
  }
}

export default function ScrollToTop() {
  const location = useLocation();
  const navigationType = useNavigationType();

  const currentKey = useRef(location.key);
  const positions = useRef(readPositions());

  // Désactive la restauration automatique du navigateur.
  useLayoutEffect(() => {
    window.history.scrollRestoration = "manual";
  }, []);

  // Sauvegarde continue de la position de la page actuelle.
  useLayoutEffect(() => {
    const handleScroll = () => {
      const key = currentKey.current;
      if (!key) return;

      positions.current[key] = window.scrollY;

      try {
        sessionStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(positions.current)
        );
      } catch (error) {
        console.warn("Erreur sauvegarde scroll :", error);
      }
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Gère les changements de page.
  useLayoutEffect(() => {
    const previousKey = currentKey.current;

    // On conserve la dernière position de la page quittée.
    if (previousKey && previousKey !== location.key) {
      positions.current[previousKey] = window.scrollY;
    }

    currentKey.current = location.key;

    if (navigationType === "POP") {
      const savedY = positions.current[location.key] ?? 0;

      // Attend le rendu de la page avant de restaurer.
      let attempts = 0;
      let frame;

      const restore = () => {
        attempts++;

        const maxScroll =
          document.documentElement.scrollHeight -
          window.innerHeight;

        if (maxScroll >= savedY || attempts >= 30) {
          window.scrollTo({
            top: Math.min(savedY, Math.max(0, maxScroll)),
            left: 0,
            behavior: "instant",
          });

          positions.current[location.key] = window.scrollY;

          try {
            sessionStorage.setItem(
              STORAGE_KEY,
              JSON.stringify(positions.current)
            );
          } catch (error) {
            console.warn("Erreur restauration scroll :", error);
          }

          return;
        }

        frame = requestAnimationFrame(restore);
      };

      frame = requestAnimationFrame(restore);

      return () => cancelAnimationFrame(frame);
    }

    // PUSH et REPLACE : nouvelle page en haut.
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });

    positions.current[location.key] = 0;

    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(positions.current)
      );
    } catch (error) {
      console.warn("Erreur sauvegarde scroll :", error);
    }
  }, [location.key, navigationType]);

  return null;
}
