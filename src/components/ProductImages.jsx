
import { useState, useEffect, useMemo, useRef } from "react";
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
import {
  FiX,
  FiMaximize2,
  FiBox,
  FiMove,
} from "react-icons/fi";

/* ========================================
   ANIMATIONS
======================================== */

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
`;

const zoomIn = keyframes`
  from { opacity: 0; transform: scale(1.025); }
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
  color: #171717;
  font-family: inherit;
  animation: ${fadeIn} 0.5s ease both;
`;

const Gallery = styled.div`
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 0;
`;

const Stage = styled.div`
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  isolation: isolate;
  background: #fff;
  animation: ${zoomIn} 0.55s ease both;
  touch-action: pan-y;
`;

const ProductImage = styled.img`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  object-fit: contain;
  object-position: center;
  cursor: zoom-in;
  padding: 12px;
  animation: ${zoomIn} 0.45s ease both;
  user-select: none;
  -webkit-user-drag: none;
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
    touch-action: pan-y;
  }
`;

const Label = styled.div`
  position: absolute;
  z-index: 5;
  top: 20px;
  right: 20px;
  padding: 9px 12px;
  background: rgba(255, 255, 255, 0.88);
  color: #171717;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 2px;
  text-transform: uppercase;
  border: 1px solid #ededed;
  pointer-events: none;

  @media (max-width: 650px) {
    top: 13px;
    right: 13px;
    font-size: 8px;
  }
`;

/* Points de navigation sur la photo */

const Dots = styled.div`
  position: absolute;
  z-index: 8;
  left: 22px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 13px;
  padding: 13px 9px;
  background: rgba(255, 255, 255, 0.78);
  border: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 30px;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);

  @media (max-width: 650px) {
    left: 12px;
    gap: 12px;
    padding: 12px 8px;
  }
`;

const Dot = styled.button`
  width: ${({ $active }) => ($active ? "9px" : "7px")};
  height: ${({ $active }) => ($active ? "9px" : "7px")};
  flex-shrink: 0;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: ${({ $active }) => ($active ? "#111" : "#aaa")};
  opacity: ${({ $active }) => ($active ? 1 : 0.65)};
  cursor: pointer;
  transition: all 0.25s ease;

  &:hover {
    background: #111;
    opacity: 1;
    transform: scale(1.2);
  }

  &:focus-visible {
    outline: 2px solid #111;
    outline-offset: 4px;
  }
`;

const Controls = styled.div`
  position: absolute;
  z-index: 7;
  right: 20px;
  bottom: 20px;
  display: flex;
  gap: 9px;

  @media (max-width: 650px) {
    right: 13px;
    bottom: 13px;
  }
`;

const IconButton = styled.button`
  width: 43px;
  height: 43px;
  display: grid;
  place-items: center;
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.94);
  color: #171717;
  cursor: pointer;
  transition: 0.25s ease;

  &:hover {
    background: #171717;
    color: #fff;
    transform: scale(1.06);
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
  bottom: 76px;
  display: flex;
  align-items: center;
  gap: 7px;
  color: #555;
  font-size: 10px;
  letter-spacing: 0.3px;
  pointer-events: none;
  opacity: 0.8;

  svg {
    font-size: 13px;
  }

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
  left: 22px;
  color: #555;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 2px;
  pointer-events: none;

  @media (max-width: 650px) {
    bottom: 17px;
    left: 13px;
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
  background: #fff;
  overflow: hidden;
  touch-action: pan-y;
`;

const FullscreenImage = styled.img`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  object-fit: contain;
  object-position: center;
  padding: 25px;
  user-select: none;
  -webkit-user-drag: none;

  @media (max-width: 650px) {
    padding: 12px;
  }
`;

const FullscreenModel = styled.div`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  background: #fff;

  canvas {
    width: 100%;
    height: 100%;
    display: block;
  }
`;

const CloseButton = styled(IconButton)`
  position: absolute;
  z-index: 10;
  top: max(20px, env(safe-area-inset-top));
  right: max(20px, env(safe-area-inset-right));
  background: rgba(255, 255, 255, 0.94);
`;

const FullscreenDots = styled(Dots)`
  position: absolute;
  left: 25px;

  @media (max-width: 650px) {
    left: 12px;
  }
`;

const FullscreenCounter = styled(Counter)`
  bottom: 25px;
  left: 25px;

  @media (max-width: 650px) {
    bottom: 17px;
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

export default function ProductImages({ images = [], model3D = null }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const touchStartY = useRef(null);
  const lastWheelTime = useRef(0);

  const urls = useMemo(() => {
    return images
      .filter((img) => img?.url)
      .map((img) => ({
        url: img.url,
        title: img.title || "",
        type: "image",
      }));
  }, [images]);

  const hasModel = Boolean(model3D?.url);

  const items = useMemo(() => {
    return [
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
    ];
  }, [urls, hasModel, model3D?.url]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [items.length, model3D?.url]);

  /* Bloquer le scroll de la page en plein écran */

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
      if (e.key === "Escape") {
        setIsFullscreen(false);
      }

      if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        setSelectedIndex((prev) =>
          prev === 0 ? items.length - 1 : prev - 1
        );
      }

      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        setSelectedIndex((prev) =>
          prev === items.length - 1 ? 0 : prev + 1
        );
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

  /* Navigation entre les photos */

  const previousItem = () => {
    setSelectedIndex((prev) =>
      prev === 0 ? items.length - 1 : prev - 1
    );
  };

  const nextItem = () => {
    setSelectedIndex((prev) =>
      prev === items.length - 1 ? 0 : prev + 1
    );
  };

  /* Défilement vertical à la molette */

  const handleWheel = (e) => {
    if (items.length <= 1 || activeItem.type === "3d") return;

    e.preventDefault();

    const now = Date.now();

    if (now - lastWheelTime.current < 450) return;

    if (Math.abs(e.deltaY) < 15) return;

    lastWheelTime.current = now;

    if (e.deltaY > 0) {
      nextItem();
    } else {
      previousItem();
    }
  };

  /* Défilement vertical au toucher */

  const handleTouchStart = (e) => {
    if (activeItem.type === "3d") return;

    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e) => {
    if (
      items.length <= 1 ||
      activeItem.type === "3d" ||
      touchStartY.current === null
    ) {
      touchStartY.current = null;
      return;
    }

    const endY = e.changedTouches[0].clientY;
    const difference = touchStartY.current - endY;

    if (Math.abs(difference) > 45) {
      if (difference > 0) {
        nextItem();
      } else {
        previousItem();
      }
    }

    touchStartY.current = null;
  };

  if (!items.length) return null;

  const activeItem = items[selectedIndex];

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

  const renderDots = (FullscreenMode = false) => {
    const DotsComponent = FullscreenMode ? FullscreenDots : Dots;

    return (
      items.length > 1 && (
        <DotsComponent aria-label="Navigation des images">
          {items.map((item, index) => (
            <Dot
              key={`${item.url}-${index}`}
              type="button"
              $active={selectedIndex === index}
              onClick={() => setSelectedIndex(index)}
              aria-label={
                item.type === "3d"
                  ? "Afficher le modèle 3D"
                  : `Afficher la photo ${index + 1}`
              }
              aria-current={selectedIndex === index ? "true" : undefined}
            />
          ))}
        </DotsComponent>
      )
    );
  };

  return (
    <Wrapper>
      <Gallery>
        <Stage
          onWheel={handleWheel}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {renderActiveContent()}

          {activeItem.type === "3d" && (
            <Label>Modèle 3D interactif</Label>
          )}

          {renderDots()}

          {activeItem.type === "image" && (
            <ZoomHint>
              <FiMove size={13} />
              Toucher pour agrandir
            </ZoomHint>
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
            onWheel={handleWheel}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onClick={() => setIsFullscreen(false)}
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

            <FullscreenCounter>
              {String(selectedIndex + 1).padStart(2, "0")}
              {" / "}
              {String(items.length).padStart(2, "0")}
            </FullscreenCounter>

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
