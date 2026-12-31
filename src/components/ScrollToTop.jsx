
import { useLayoutEffect, useRef } from "react";
import {
  useLocation,
  useNavigationType,
} from "react-router-dom";

const STORAGE_KEY = "numa_scroll_positions";

function readPositions() {
  try {
    const data = sessionStorage.getItem(STORAGE_KEY);
    const parsed = data ? JSON.parse(data) : {};

    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? parsed
      : {};
  } catch {
    return {};
  }
}

function writePositions(positions) {
  try {
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(positions)
    );
  } catch (error) {
    console.warn("NUMA : impossible de sauvegarder le scroll.", error);
  }
}

export default function ScrollToTop() {
  const location = useLocation();
  const navigationType = useNavigationType();

  const currentKey = useRef(location.key);
  const positions = useRef(readPositions());
  const restoring = useRef(false);

  // Désactive la restauration automatique du navigateur.
  useLayoutEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  // Sauvegarde la position pendant le défilement.
  useLayoutEffect(() => {
    const saveCurrentPosition = () => {
      if (restoring.current) return;

      const key = currentKey.current;
      if (!key) return;

      positions.current[key] = window.scrollY;
      writePositions(positions.current);
    };

    window.addEventListener("scroll", saveCurrentPosition, {
      passive: true,
    });

    window.addEventListener("pagehide", saveCurrentPosition);

    return () => {
      window.removeEventListener("scroll", saveCurrentPosition);
      window.removeEventListener("pagehide", saveCurrentPosition);
    };
  }, []);

  // Gère les nouvelles pages et les retours dans l'historique.
  useLayoutEffect(() => {
    const newKey = location.key;
    const previousKey = currentKey.current;

    // Évite de rejouer le traitement si la clé n'a pas changé.
    if (previousKey === newKey) return;

    // Sauvegarde la page que l'utilisateur quitte.
    if (previousKey) {
      positions.current[previousKey] = window.scrollY;
      writePositions(positions.current);
    }

    currentKey.current = newKey;

    // Nouvelle navigation : commencer en haut.
    if (navigationType !== "POP") {
      restoring.current = false;

      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant",
      });

      positions.current[newKey] = 0;
      writePositions(positions.current);

      return;
    }

    // Retour ou avance dans l'historique : restaurer la position.
    const savedY = Number(positions.current[newKey]) || 0;

    if (savedY <= 0) {
      restoring.current = false;
      window.scrollTo(0, 0);
      return;
    }

    restoring.current = true;

    let frameId = null;
    let resizeObserver = null;
    let mutationObserver = null;
    let stableFrames = 0;
    let previousHeight = -1;
    let cancelled = false;

    const cleanup = () => {
      cancelled = true;

      if (frameId !== null) {
        cancelAnimationFrame(frameId);
      }

      resizeObserver?.disconnect();
      mutationObserver?.disconnect();

      window.removeEventListener("resize", scheduleRestore);
      window.removeEventListener("load", scheduleRestore, true);
    };

    const finishRestore = () => {
      if (cancelled) return;

      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );

      window.scrollTo({
        top: Math.min(savedY, maxScroll),
        left: 0,
        behavior: "instant",
      });

      positions.current[newKey] = window.scrollY;
      writePositions(positions.current);

      restoring.current = false;
      cleanup();
    };

    const checkRestore = () => {
      if (cancelled) return;

      // Si une page utilise cet attribut, on attend la fin de son chargement.
      const loadingElement = document.querySelector(
        '[data-scroll-ready="false"]'
      );

      if (loadingElement) {
        stableFrames = 0;
        return;
      }

      const height = document.documentElement.scrollHeight;
      const maxScroll = Math.max(0, height - window.innerHeight);

      // La page doit pouvoir retrouver la position enregistrée.
      if (maxScroll < savedY) {
        stableFrames = 0;
        previousHeight = height;
        return;
      }

      // Attend que la hauteur soit stable pendant plusieurs images.
      if (height === previousHeight) {
        stableFrames++;
      } else {
        stableFrames = 0;
        previousHeight = height;
      }

      if (stableFrames >= 3) {
        finishRestore();
        return;
      }

      frameId = requestAnimationFrame(checkRestore);
    };

    function scheduleRestore() {
      if (cancelled || frameId !== null) return;

      frameId = requestAnimationFrame(() => {
        frameId = null;
        checkRestore();
      });
    }

    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(scheduleRestore);
      resizeObserver.observe(document.documentElement);

      if (document.body) {
        resizeObserver.observe(document.body);
      }
    }

    if ("MutationObserver" in window) {
      mutationObserver = new MutationObserver(scheduleRestore);

      mutationObserver.observe(document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["data-scroll-ready"],
      });
    }

    window.addEventListener("resize", scheduleRestore);
    window.addEventListener("load", scheduleRestore, true);

    scheduleRestore();

    return cleanup;
  }, [location.key, navigationType]);

  return null;
}
