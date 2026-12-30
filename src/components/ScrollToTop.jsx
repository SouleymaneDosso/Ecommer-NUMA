
import { useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

export default function ScrollToTop() {
  const location = useLocation();
  const navigationType = useNavigationType();

  // Mémoriser la position de chaque page visitée
  const positions = useRef(new Map());

  useLayoutEffect(() => {
    // Désactiver la restauration automatique du navigateur
    window.history.scrollRestoration = "manual";

    const currentKey = location.key;

    if (navigationType === "POP") {
      // Retour précédent ou suivant : restaurer la position
      const savedPosition = positions.current.get(currentKey);

      const targetPosition = savedPosition ?? 0;

      window.scrollTo(0, targetPosition);
    } else {
      // Nouvelle navigation : commencer en haut
      window.scrollTo(0, 0);
    }

    // Sauvegarder la position de cette page avant de la quitter
    return () => {
      positions.current.set(currentKey, window.scrollY);
    };
  }, [location.key, navigationType]);

  return null;
}
