import { useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const STORAGE_KEY = "numa_scroll_positions";
const RESTORE_TIMEOUT_MS = 10000;
const USER_EVENTS = ["wheel", "touchstart", "pointerdown", "keydown"];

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

    window.addEventListener("scroll", savePosition, { passive: true });
    window.addEventListener("pagehide", savePosition);

    return () => {
      window.removeEventListener("scroll", savePosition);
      window.removeEventListener("pagehide", savePosition);
    };
  }, []);

  // Gestion des changements de page.
  useLayoutEffect(() => {
    const newKey = location.key;
    if (currentKey.current === newKey) return;

  
    currentKey.current = newKey;

    // Changement de filtre : on ne touche pas au défilement.
    if (navigationType === "REPLACE" && location.state?.keepScroll) {
      positions.current[newKey] = window.scrollY;
      writePositions(positions.current);
      return;
    }

    // Retour / avance : position enregistrée. Nouvelle navigation : haut.
    const savedY =
      navigationType === "POP" ? Number(positions.current[newKey]) || 0 : 0;

  if (savedY <= 0) {
  restoring.current = false;
  const toTop = () =>
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  toTop();
  // Safari : on réapplique à l'image suivante.
  const id = requestAnimationFrame(toTop);
  return () => cancelAnimationFrame(id);
}

    restoring.current = true;

    const deadline = performance.now() + RESTORE_TIMEOUT_MS;
    let frameId;
    let previousHeight = -1;
    let stableFrames = 0;

    // Arrête la restauration (terminée, ou l'utilisateur reprend la main).
    const stop = () => {
      cancelAnimationFrame(frameId);
      USER_EVENTS.forEach((e) => window.removeEventListener(e, stop));
      restoring.current = false;
    };

    // Attend que la page soit chargée, assez haute et stable.
    const check = () => {
      const height = document.documentElement.scrollHeight;
      const ready =
        !document.querySelector('[data-scroll-ready="false"]') &&
        height - window.innerHeight >= savedY;

      stableFrames = ready && height === previousHeight ? stableFrames + 1 : 0;
      previousHeight = height;

      if (stableFrames >= 4 || performance.now() > deadline) {
        window.scrollTo(0, savedY);
        stop();
        return;
      }

      frameId = requestAnimationFrame(check);
    };

    USER_EVENTS.forEach((e) =>
      window.addEventListener(e, stop, { passive: true })
    );
    frameId = requestAnimationFrame(check);

    return stop;
  }, [location.key, navigationType]);

  return null;
}