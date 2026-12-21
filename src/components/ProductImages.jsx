
import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import styled, { keyframes } from "styled-components";
import { Canvas } from "@react-three/fiber";
import {
  OrbitControls,
  useGLTF,
  Center,
  Bounds,
  Environment,
} from "@react-three/drei";
import { FiX, FiMaximize2, FiBox } from "react-icons/fi";

/* ========================================
   ANIMATIONS
======================================== */

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const zoomIn = keyframes`
  from { opacity: 0; transform: scale(1.015); }
  to { opacity: 1; transform: scale(1); }
`;

/* ========================================
   STYLES
======================================== */

const Wrapper = styled.div`
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  color: #171717;
  font-family: inherit;
`;

const Gallery = styled.div`
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 0;
`;

const Stage = styled.div`
  position: relative;
  isolation: isolate;
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  background: #fff;
  touch-action: none;
  overscroll-behavior: contain;
`;

const ProductImage = styled.img`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  object-position: center;
  padding: 0;
  margin: 0;
  cursor: zoom-in;
  user-select: none;
  -webkit-user-drag: none;
  animation: ${zoomIn} 0.35s ease both;
`;

const ModelStage = styled.div`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  background: #fff;

  canvas {
    display: block;
    width: 100%;
    height: 100%;
    touch-action: none;
  }
`;

const Dots = styled.div`
  position: absolute;
  z-index: 8;
  top: 50%;
  left: 20px;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 13px;
  padding: 0;
  margin: 0;
  background: transparent;
  border: none;
  pointer-events: auto;

  @media (max-width: 650px) {
    left: 13px;
    gap: 12px;
  }
`;

const Dot = styled.button`
  display: block;
  flex-shrink: 0;
  width: ${({ $active }) => ($active ? "9px" : "6px")};
  height: ${({ $active }) => ($active ? "9px" : "6px")};
  padding: 0;
  margin: 0;
  border: none;
  border-radius: 50%;
  background: ${({ $active }) => ($active ? "#111" : "#999")};
  opacity: ${({ $active }) => ($active ? 1 : 0.65)};
  cursor: pointer;
  transition: width 0.2s ease, height 0.2s ease, opacity 0.2s ease;

  &:hover {
    opacity: 1;
  }

  &:focus-visible {
    outline: 1px solid #111;
    outline-offset: 4px;
  }
`;

const Label = styled.div`
  position: absolute;
  z-index: 5;
  top: 20px;
  right: 20px;
  color: #171717;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 2px;
  text-transform: uppercase;
  pointer-events: none;

  @media (max-width: 650px) {
    top: 13px;
    right: 13px;
  }
`;

const Controls = styled.div`
  position: absolute;
  z-index: 7;
  right: 20px;
  bottom: 20px;

  @media (max-width: 650px) {
    right: 13px;
    bottom: 13px;
  }
`;

const IconButton = styled.button`
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  padding: 0;
  border: 1px solid rgba(0, 0, 0, 0.12);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.92);
  color: #171717;
  cursor: pointer;
  transition: 0.2s ease;

  &:hover {
    background: #171717;
    color: #fff;
  }

  &:focus-visible {
    outline: 2px solid #171717;
    outline-offset: 3px;
  }
`;

const ZoomHint = styled.div`
  position: absolute;
  z-index: 5;
  right: 20px;
  bottom: 73px;
  color: #555;
  font-size: 10px;
  letter-spacing: 0.3px;
  pointer-events: none;
  opacity: 0.8;

  @media (max-width: 650px) {
    right: 13px;
    bottom: 65px;
    font-size: 9px;
  }
`;

const Counter = styled.div`
  position: absolute;
  z-index: 5;
  bottom: 25px;
  left: 20px;
  color: #555;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 2px;
  pointer-events: none;

  @media (max-width: 650px) {
    left: 13px;
    bottom: 17px;
  }
`;

/* ========================================
   FULLSCREEN
======================================== */

const Fullscreen = styled.div`
  position: fixed;
  inset: 0;
  z-index: 2147483647;
  width: 100%;
  height: 100%;
  height: 100dvh;
  overflow: hidden;
  background: #fff;
  touch-action: none;
  overscroll-behavior: contain;
`;

const FullscreenImage = styled.img`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  object-fit: contain;
  object-position: center;
  padding: 0;
  margin: 0;
  user-select: none;
  -webkit-user-drag: none;
`;

const FullscreenModel = styled.div`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  background: #fff;

  canvas {
    display: block;
    width: 100%;
    height: 100%;
    touch-action: none;
  }
`;

const CloseButton = styled(IconButton)`
  position: absolute;
  z-index: 10;
  top: max(20px, env(safe-area-inset-top));
  right: max(20px, env(safe-area-inset-right));
`;

const FullscreenDots = styled(Dots)`
  left: 25px;

  @media (max-width: 650px) {
    left: 13px;
  }
`;

/* ========================================
   3D MODEL
======================================== */

function ProductModel({ url }) {
  const { scene } = useGLTF(url);

  return (
    <Bounds fit clip observe margin={1.3}>
      <Center>
        <primitive object={scene} />
      </Center>
    </Bounds>
  );
}

function ModelViewer({ url }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 38 }}
      dpr={[1, 2]}
      shadows
      gl={{ antialias: true, alpha: false }}
    >
      <color attach="background" args={["#ffffff"]} />
      <ambientLight intensity={1.5} />
      <directionalLight position={[4, 6, 5]} intensity={2} castShadow />
      <directionalLight position={[-4, 2, -3]} intensity={1} />
      <Environment preset="studio" />

      <ProductModel url={url} />

      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.06}
        enablePan={false}
        minDistance={2}
        maxDistance={8}
      />
    </Canvas>
  );
}

/* ========================================
   MAIN COMPONENT
======================================== */

export default function ProductImages({
  images = [],
  model3D = null,
  onReachEnd,
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const touchStartY = useRef(null);
  const wheelLocked = useRef(false);
  const endTriggered = useRef(false);

  const urls = useMemo(
    () =>
      images
        .filter((img) => img?.url)
        .map((img) => ({
          url: img.url,
          title: img.title || "",
          type: "image",
        })),
    [images]
  );

  const hasModel = Boolean(model3D?.url);

  const items = useMemo(
    () => [
      ...urls,
      ...(hasModel
        ? [
            {
              url: model3D.url,
              title: "Modèle 3D",
              type: "3d",
            },
          ]
        : []),
    ],
    [urls, hasModel, model3D?.url]
  );

  const activeItem = items[selectedIndex];

  useEffect(() => {
    setSelectedIndex(0);
    endTriggered.current = false;
  }, [items.length, model3D?.url]);

  useEffect(() => {
    endTriggered.current = false;
  }, [selectedIndex]);

  /* ========================================
     VERROUILLAGE DU SCROLL DU MODAL
  ======================================== */

  useEffect(() => {
    if (!isFullscreen) return;

    const scrollY = window.scrollY;
    const body = document.body;
    const html = document.documentElement;

    const previousBodyStyles = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      overflow: body.style.overflow,
      touchAction: body.style.touchAction,
    };

    const previousHtmlStyles = {
      overflow: html.style.overflow,
      overscrollBehavior: html.style.overscrollBehavior,
    };

    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    body.style.overflow = "hidden";
    body.style.touchAction = "none";

    html.style.overflow = "hidden";
    html.style.overscrollBehavior = "none";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsFullscreen(false);

      if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        setSelectedIndex((prev) => Math.max(0, prev - 1));
      }

      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        setSelectedIndex((prev) => Math.min(items.length - 1, prev + 1));
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      Object.assign(body.style, previousBodyStyles);
      Object.assign(html.style, previousHtmlStyles);
      window.scrollTo(0, scrollY);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isFullscreen, items.length]);

  if (!items.length) return null;

  /* ========================================
     NAVIGATION
  ======================================== */

  const previousItem = useCallback(() => {
    setSelectedIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const nextItem = useCallback(
    (allowPanel = true) => {
      setSelectedIndex((prev) => {
        if (prev < items.length - 1) {
          return prev + 1;
        }

        if (allowPanel && !endTriggered.current) {
          endTriggered.current = true;
          onReachEnd?.();
        }

        return prev;
      });
    },
    [items.length, onReachEnd]
  );

  /* ========================================
     MOLETTE : LA PAGE NE DÉFILE PAS
  ======================================== */

  const handleWheel = (e, allowPanel = true) => {
    if (activeItem?.type === "3d" || items.length <= 1) return;

    e.preventDefault();
    e.stopPropagation();

    if (wheelLocked.current || Math.abs(e.deltaY) < 12) return;

    wheelLocked.current = true;

    if (e.deltaY > 0) {
      nextItem(allowPanel);
    } else {
      previousItem();
    }

    window.setTimeout(() => {
      wheelLocked.current = false;
    }, 450);
  };

  /* ========================================
     TOUCH : SWIPE VERTICAL
  ======================================== */

  const handleTouchStart = (e) => {
    if (activeItem?.type === "3d") return;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e, allowPanel = true) => {
    if (
      activeItem?.type === "3d" ||
      touchStartY.current === null ||
      items.length <= 1
    ) {
      touchStartY.current = null;
      return;
    }

    const endY = e.changedTouches[0].clientY;
    const distance = touchStartY.current - endY;

    if (Math.abs(distance) > 45) {
      if (distance > 0) {
        nextItem(allowPanel);
      } else {
        previousItem();
      }
    }

    touchStartY.current = null;
  };

  /* ========================================
     DOTS
  ======================================== */

  const renderDots = (fullscreen = false) => {
    const DotsComponent = fullscreen ? FullscreenDots : Dots;

    if (items.length <= 1) return null;

    return (
      <DotsComponent aria-label="Navigation des photos">
        {items.map((item, index) => (
          <Dot
            key={`${item.url}-${index}`}
            type="button"
            $active={selectedIndex === index}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedIndex(index);
            }}
            aria-label={
              item.type === "3d"
                ? "Afficher le modèle 3D"
                : `Afficher la photo ${index + 1}`
            }
            aria-current={selectedIndex === index ? "true" : undefined}
          />
        ))}
      </DotsComponent>
    );
  };

  /* ========================================
     CONTENU ACTIF
  ======================================== */

  const renderActiveContent = () => {
    if (activeItem.type === "3d") {
      return (
        <ModelStage>
          <ModelViewer url={activeItem.url} />
        </ModelStage>
      );
    }

    return (
      <ProductImage
        key={activeItem.url}
        src={activeItem.url}
        alt={activeItem.title || "Photo du produit"}
        onClick={() => setIsFullscreen(true)}
        draggable={false}
      />
    );
  };

  /* ========================================
     RENDER
  ======================================== */

  return (
    <Wrapper>
      <Gallery>
        <Stage
          onWheel={(e) => handleWheel(e, true)}
          onTouchStart={handleTouchStart}
          onTouchEnd={(e) => handleTouchEnd(e, true)}
        >
          {renderActiveContent()}

          {activeItem.type === "3d" && (
            <Label>
              <FiBox size={12} /> MODÈLE 3D
            </Label>
          )}

          {renderDots()}

          {activeItem.type === "image" && (
            <ZoomHint>Toucher pour agrandir</ZoomHint>
          )}

          <Counter>
            {String(selectedIndex + 1).padStart(2, "0")}
            {" / "}
            {String(items.length).padStart(2, "0")}
          </Counter>

          <Controls>
            <IconButton
              type="button"
              onClick={() => setIsFullscreen(true)}
              aria-label="Ouvrir en plein écran"
            >
              <FiMaximize2 size={18} />
            </IconButton>
          </Controls>
        </Stage>
      </Gallery>

      {isFullscreen &&
        createPortal(
          <Fullscreen
            onClick={() => setIsFullscreen(false)}
            onWheel={(e) => handleWheel(e, false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={(e) => handleTouchEnd(e, false)}
          >
            {activeItem.type === "3d" ? (
              <FullscreenModel onClick={(e) => e.stopPropagation()}>
                <ModelViewer
                  key={`fullscreen-${activeItem.url}`}
                  url={activeItem.url}
                />
              </FullscreenModel>
            ) : (
              <FullscreenImage
                src={activeItem.url}
                alt={activeItem.title || "Photo du produit"}
                onClick={(e) => e.stopPropagation()}
                draggable={false}
              />
            )}

            {renderDots(true)}

            <CloseButton
              type="button"
              onClick={() => setIsFullscreen(false)}
              aria-label="Fermer le plein écran"
            >
              <FiX size={21} />
            </CloseButton>
          </Fullscreen>,
          document.body
        )}
    </Wrapper>
  );
}
