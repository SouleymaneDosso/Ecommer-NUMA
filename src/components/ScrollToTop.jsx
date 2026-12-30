
import { useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const scrollPositions = new Map();

export default function ScrollToTop() {
  const location = useLocation();
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    window.history.scrollRestoration = "manual";

    const key = location.key;

    console.log("🚀 NAVIGATION :", {
      pathname: location.pathname,
      search: location.search,
      type: navigationType,
      scrollY: window.scrollY,
      locationKey: key,
    });

    // Nouvelle navigation : retour en haut
    if (navigationType !== "POP") {
      window.scrollTo(0, 0);
    } else {
      // Retour / avance navigateur : restauration
      const savedY = scrollPositions.get(key) ?? 0;

      console.log("↩️ RESTAURATION POP :", {
        savedY,
        locationKey: key,
      });

      requestAnimationFrame(() => {
        window.scrollTo(0, savedY);
      });
    }

    // Diagnostic du scroll
    const debugScroll = () => {
      console.log("📍 SCROLL EVENT :", {
        scrollY: window.scrollY,
        innerHeight: window.innerHeight,
        scrollHeight: document.documentElement.scrollHeight,
        bodyHeight: document.body.scrollHeight,
      });
    };

    window.addEventListener("scroll", debugScroll, {
      passive: true,
    });

    // Vérifications à différents moments
    const delays = [0, 100, 300, 700, 1200, 3000];

    const timers = delays.map((delay) =>
      setTimeout(() => {
        console.log(`⏱️ SCROLL après ${delay}ms :`, {
          scrollY: window.scrollY,
          scrollHeight: document.documentElement.scrollHeight,
          bodyHeight: document.body.scrollHeight,
        });
      }, delay)
    );

    return () => {
      // Mémorise la position de la page quittée
      scrollPositions.set(key, window.scrollY);

      console.log("💾 POSITION SAUVEGARDÉE :", {
        pathname: location.pathname,
        scrollY: window.scrollY,
        locationKey: key,
      });

      window.removeEventListener("scroll", debugScroll);

      timers.forEach(clearTimeout);
    };
  }, [location.key, location.pathname, location.search, navigationType]);

  return null;
}
