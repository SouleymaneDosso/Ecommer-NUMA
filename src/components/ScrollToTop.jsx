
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
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(positions));
  } catch (error) {
    console.warn("NUMA : sauvegarde du scroll impossible.", error);
  }
}

export default function ScrollToTop() {
  const location = useLocation();
  const navigationType = useNavigationType();

  const currentKey = useRef(location.key);
  const positions = useRef(readPositions());
  const restoring = useRef(false);

  // Désactive la restauration native pour éviter les conflits.
  useLayoutEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  // Enregistre continuellement la position de la page actuelle.
  useLayoutEffect(() => {
    const savePosition = () => {
      if (restoring.current) return;

      const key = currentKey.current;
      if (!key) return;

      positions.current[key] = window.scrollY;
      writePositions(positions.current);
    };

    window.addEventListener("scroll", savePosition, {
      passive: true,
    });

    window.addEventListener("pagehide", savePosition);

    return () => {
      window.removeEventListener("scroll", savePosition);
      window.removeEventListener("pagehide", savePosition);
    };
  }, []);

  // Gestion des changements de page.
  useLayoutEffect(() => {
    const newKey = location.key;
    const previousKey = currentKey.current;

    if (previousKey === newKey) return;

    // Sauvegarde de la page quittée.
    if (previousKey) {
      positions.current[previousKey] = window.scrollY;
      writePositions(positions.current);
    }

    currentKey.current = newKey;

    // Nouvelle navigation : toujours commencer en haut.
    if (navigationType !== "POP") {
      restoring.current = false;

      positions.current[newKey] = 0;
      writePositions(positions.current);

      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "auto",
      });

      return;
    }

    // Retour / avance : récupérer la position de cette entrée.
    const latestPositions = readPositions();
    positions.current = latestPositions;

    const savedY = Math.max(
      0,
      Number(latestPositions[newKey]) || 0
    );

    if (savedY === 0) {
      restoring.current = false;

      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "auto",
      });

      return;
    }

    restoring.current = true;

    let frameId = null;
    let resizeObserver = null;
    let mutationObserver = null;
    let cancelled = false;
    let stableFrames = 0;
    let previousHeight = -1;
    let attempts = 0;

    const cleanup = () => {
      cancelled = true;

      if (frameId !== null) {
        cancelAnimationFrame(frameId);
        frameId = null;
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

      const targetY = Math.min(savedY, maxScroll);

      window.scrollTo({
        top: targetY,
        left: 0,
        behavior: "auto",
      });

      positions.current[newKey] = targetY;
      writePositions(positions.current);

      restoring.current = false;
      cleanup();
    };

    const checkRestore = () => {
      if (cancelled) return;

      attempts++;

      const loadingElement = document.querySelector(
        '[data-scroll-ready="false"]'
      );

      const height = document.documentElement.scrollHeight;
      const maxScroll = Math.max(
        0,
        height - window.innerHeight
      );

      // On attend que les données nécessaires soient chargées.
      if (loadingElement) {
        stableFrames = 0;
      } else if (maxScroll >= savedY) {
        // On attend quelques images pour laisser la mise en page se stabiliser.
        if (height === previousHeight) {
          stableFrames++;
        } else {
          stableFrames = 0;
          previousHeight = height;
        }

        if (stableFrames >= 4) {
          finishRestore();
          return;
        }
      } else {
        stableFrames = 0;
        previousHeight = height;
      }

      // Sécurité : ne jamais rester bloqué indéfiniment.
      if (attempts >= 300) {
        finishRestore();
        return;
      }

      // Nouvelle vérification, même si aucun observateur ne se déclenche.
      frameId = requestAnimationFrame(checkRestore);
    };

    function scheduleRestore() {
      if (cancelled || frameId !== null) return;

      frameId = requestAnimationFrame(checkRestore);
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
