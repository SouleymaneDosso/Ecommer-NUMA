
import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollToTop() {
  const { pathname, search, hash } = useLocation();

  useLayoutEffect(() => {
    // Réinitialiser le scroll principal
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });

    // Réinitialiser les conteneurs scrollables
    document.querySelectorAll("*").forEach((element) => {
      const style = window.getComputedStyle(element);

      if (
        (style.overflowY === "auto" ||
          style.overflowY === "scroll") &&
        element.scrollTop > 0
      ) {
        element.scrollTop = 0;
      }
    });
  }, [pathname, search, hash]);

  return null;
}
