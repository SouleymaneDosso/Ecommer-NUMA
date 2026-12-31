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

  useLayoutEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  // Sauvegarde la position de la page actuellement affichée.
  useLayoutEffect(() => {
    const handleScroll = () => {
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

    // On sauvegarde la page que l'on quitte.
    if (currentKey.current && currentKey.current !== newKey) {
      savePosition(currentKey.current, window.scrollY);
    }

    if (currentKey.current === newKey) {
      if (!pendingRestore.current) return;
    } else {
      currentKey.current = newKey;

      if (navigationType === "POP") {
        const positions = readPositions();
        const savedY = positions[newKey] ?? 0;

        if (savedY > 0) {
          pendingRestore.current = {
            key: newKey,
            y: savedY,
          };

          // On attend les vrais produits avant de restaurer.
          window.scrollTo(0, 0);
        } else {
          pendingRestore.current = null;
          window.scrollTo(0, 0);
        }
      } else {
        pendingRestore.current = null;
        window.scrollTo(0, 0);
        savePosition(newKey, 0);
      }
    }

    let resizeObserver;
    let mutationObserver;

    const tryRestore = () => {
      const pending = pendingRestore.current;

      if (!pending || pending.key !== newKey) return true;

      // Si une page indique qu'elle charge encore ses produits,
      // on attend qu'elle soit prête.
      const loadingPage = document.querySelector(
        '[data-scroll-ready="false"]'
      );

      if (loadingPage) return false;

      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;

      // La page doit pouvoir atteindre l'ancienne position.
      if (maxScroll < pending.y) return false;

      window.scrollTo({
        top: pending.y,
        left: 0,
        behavior: "auto",
      });

      pendingRestore.current = null;
      savePosition(newKey, pending.y);

      resizeObserver?.disconnect();
      mutationObserver?.disconnect();

      return true;
    };

    if (!tryRestore()) {
      if ("ResizeObserver" in window) {
        resizeObserver = new ResizeObserver(() => {
          tryRestore();
        });

        resizeObserver.observe(document.documentElement);

        if (document.body) {
          resizeObserver.observe(document.body);
        }
      }

      if ("MutationObserver" in window) {
        mutationObserver = new MutationObserver(() => {
          tryRestore();
        });

        mutationObserver.observe(document.documentElement, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ["data-scroll-ready"],
        });
      }

      window.addEventListener("resize", tryRestore);
    }

    return () => {
      resizeObserver?.disconnect();
      mutationObserver?.disconnect();
      window.removeEventListener("resize", tryRestore);
    };
  }, [location.key, navigationType]);

  return null;
}