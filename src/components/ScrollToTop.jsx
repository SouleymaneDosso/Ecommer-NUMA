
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
    console.warn("Impossible de sauvegarder le scroll :", error);
  }
}

export default function ScrollToTop() {
  const location = useLocation();
  const navigationType = useNavigationType();

  const currentKey = useRef(null);
  const pendingRestore = useRef(null);

  // Désactive la restauration automatique du navigateur :
  // c'est notre composant qui gère le scroll.
  useLayoutEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  // Sauvegarde la position pendant le défilement.
  useLayoutEffect(() => {
    const handleScroll = () => {
      // Ne pas enregistrer le zéro pendant une restauration en attente.
      if (pendingRestore.current) return;

      if (currentKey.current) {
        savePosition(currentKey.current, window.scrollY);
      }
    };

    const handlePageHide = () => {
      if (currentKey.current && !pendingRestore.current) {
        savePosition(currentKey.current, window.scrollY);
      }
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    window.addEventListener("pagehide", handlePageHide);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("pagehide", handlePageHide);
    };
  }, []);

  useLayoutEffect(() => {
    const newKey = location.key;

    // Sauvegarde la page que l'on quitte.
    if (currentKey.current && currentKey.current !== newKey) {
      savePosition(currentKey.current, window.scrollY);
    }

    // En cas de rejeu StrictMode, on réinstalle simplement
    // l'observateur si une restauration attend encore.
    if (currentKey.current === newKey) {
      if (!pendingRestore.current) return;
    } else {
      currentKey.current = newKey;

      if (navigationType === "POP") {
        const positions = readPositions();
        const savedY = positions[newKey] ?? 0;

        pendingRestore.current = savedY > 0
          ? { key: newKey, y: savedY }
          : null;

        if (!savedY) {
          window.scrollTo(0, 0);
        }
      } else {
        pendingRestore.current = null;
        window.scrollTo(0, 0);
        savePosition(newKey, 0);
      }
    }

    let observer;

    const tryRestore = () => {
      const pending = pendingRestore.current;

      if (!pending || pending.key !== newKey) return true;

      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;

      // On attend que les produits et le contenu soient chargés
      // et que la page puisse atteindre la position mémorisée.
      if (maxScroll < pending.y) return false;

      window.scrollTo({
        top: pending.y,
        left: 0,
        behavior: "auto",
      });

      pendingRestore.current = null;
      savePosition(newKey, pending.y);

      if (observer) observer.disconnect();

      return true;
    };

    if (!tryRestore()) {
      if ("ResizeObserver" in window) {
        observer = new ResizeObserver(() => {
          tryRestore();
        });

        observer.observe(document.documentElement);

        if (document.body) {
          observer.observe(document.body);
        }
      }

      window.addEventListener("resize", tryRestore);
    }

    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener("resize", tryRestore);
    };
  }, [location.key, navigationType]);

  return null;
}
