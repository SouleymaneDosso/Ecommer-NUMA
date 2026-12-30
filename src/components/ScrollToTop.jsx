
import { useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const scrollPositions = new Map();

export default function ScrollToTop() {
  const location = useLocation();
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    window.history.scrollRestoration = "manual";

    const key = location.key;

    if (navigationType === "POP") {
      const savedY = scrollPositions.get(key) ?? 0;

      requestAnimationFrame(() => {
        window.scrollTo(0, savedY);
      });
    } else {
      window.scrollTo(0, 0);
    }

    return () => {
      scrollPositions.set(key, window.scrollY);
    };
  }, [location.key, navigationType]);

  return null;
}
