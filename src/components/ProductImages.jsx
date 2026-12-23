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
import { FiX, FiMaximize2 } from "react-icons/fi";

/* ========================================
   ANIMATIONS
======================================== */

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const zoomIn = keyframes`
  from {
    opacity: 0;
    transform: scale(1.015);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
`;

/* ========================================
   GALERIE
======================================== */

const Wrapper = styled.div`
  position: relative;
  width: 100%;
  min-width: 0;
  min-height: 0;
  aspect-ratio: 4 / 5;
  overflow: hidden;
  background: #f7f7f5;

  @media (min-width: 1024px) {
    aspect-ratio: auto;
    height: 100%;
    min-height: 480px;
    max-height: 760px;
  }

  @media (max-width: 650px) {
    aspect-ratio: 4 / 5;
    min-height: 390px;
    max-height: 680px;
  }
`;

const Gallery = styled.div`
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 0;
`;

const Stage = styled.div`
  display: flex;
  width: 100%;
  height: 100%;
  min-height: 0;

  overflow-x: auto;
  overflow-y: hidden;

  scroll-snap-type: x mandatory;
  scroll-behavior: smooth;
  overscroll-behavior-x: contain;
  -webkit-overflow-scrolling: touch;

  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  background: #f7f7f5;
`;

const Slide = styled.div`
  position: relative;
  flex: 0 0 100%;
  width: 100%;
  height: 100%;
  min-width: 0;
  overflow: hidden;

  scroll-snap-align: start;
  scroll-snap-stop: always;

  background: #f7f7f5;
`;

const ProductImage = styled.img`
  display: block;
  width: 100%;
  height: 100%;

  object-fit: cover;
  object-position: center;

  cursor: zoom-in;
  user-select: none;
  -webkit-user-drag: none;

  animation: ${zoomIn} 0.35s ease both;
`;

const ProductVideo = styled.video`
  display: block;
  width: 100%;
  height: 100%;

  object-fit: cover;
  object-position: center;

  background: #000;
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

/* ========================================
   INDICATEUR HORIZONTAL MINIMALISTE
======================================== */

const ProgressTrack = styled.div`
  position: absolute;
  z-index: 8;

  left: 20px;
  right: 20px;
  bottom: 20px;

  height: 2px;
  overflow: hidden;

  background: rgba(20, 20, 20, 0.16);

  @media (max-width: 650px) {
    left: 13px;
    right: 13px;
    bottom: 13px;
  }
`;

const ProgressFill = styled.div`
  width: ${({ $progress }) => `${$progress}%`};
  height: 100%;

  background: #171717;

  transition: width 0.35s ease;
`;

/* ========================================
   BOUTON PLEIN ECRAN
======================================== */

const Controls = styled.div`
  position: absolute;
  z-index: 9;
  right: 20px;
  top: 20px;

  @media (max-width: 650px) {
    right: 13px;
    top: 13px;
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

/* ========================================
   PLEIN ECRAN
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

  animation: ${fadeIn} 0.2s ease;
`;

const FullscreenContent = styled.div`
  position: absolute;
  inset: 0;

  display: flex;
  align-items: center;
  justify-content: center;

  background: #fff;
`;

const FullscreenImage = styled.img`
  display: block;
  width: 100%;
  height: 100%;

  object-fit: contain;
  object-position: center;

  user-select: none;
  -webkit-user-drag: none;
`;

const FullscreenVideo = styled.video`
  display: block;
  width: 100%;
  height: 100%;

  object-fit: contain;
  background: #000;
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
  }
`;

const CloseButton = styled(IconButton)`
  position: absolute;
  z-index: 10;

  top: max(20px, env(safe-area-inset-top));
  right: max(20px, env(safe-area-inset-right));
`;

/* ========================================
   MODELE 3D
======================================== */

function ProductModel({ url }) {
  const { scene } = useGLTF(url);

  const clonedScene = useMemo(() => scene.clone(true), [scene]);

  return (
    <Bounds fit clip observe margin={1.3}>
      <Center>
        <primitive object={clonedScene} />
      </Center>
    </Bounds>
  );
}

function ModelViewer({ url }) {
  if (!url) return null;

  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 38 }}
      dpr={[1, 2]}
      shadows
      gl={{
        antialias: true,
        alpha: false,
      }}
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
   COMPOSANT PRINCIPAL
======================================== */

export default function ProductImages({
  images = [],
  videos = [],
  model3D = null,
  onReachEnd,
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const stageRef = useRef(null);
  const endTriggered = useRef(false);
  const touchStartX = useRef(null);

  /* ========================================
     IMAGES
  ======================================== */

  const imageItems = useMemo(
    () =>
      images
        .filter((img) => img?.url)
        .map((img) => ({
          url: img.url,
          title: img.title || "",
          type: "image",
        })),
    [images],
  );

  /* ========================================
     VIDEOS
  ======================================== */

  const videoItems = useMemo(
    () =>
      videos
        .filter((video) => video?.url)
        .map((video) => ({
          url: video.url,
          title: video.title || video.titre || "",
          type: "video",
        })),
    [videos],
  );

  /* ========================================
     MODELE 3D
  ======================================== */

  const modelUrl = typeof model3D === "string" ? model3D : model3D?.url || null;

  /* ========================================
     ELEMENTS DE GALERIE
  ======================================== */

  const items = useMemo(
    () => [
      ...imageItems,
      ...videoItems,
      ...(modelUrl
        ? [
            {
              url: modelUrl,
              title: "",
              type: "3d",
            },
          ]
        : []),
    ],
    [imageItems, videoItems, modelUrl],
  );

  const activeItem = items[selectedIndex] || items[0];

  const progress =
    items.length > 1 ? ((selectedIndex + 1) / items.length) * 100 : 100;

  /* ========================================
     NAVIGATION
  ======================================== */

  const goTo = useCallback(
    (index) => {
      const safeIndex = Math.max(0, Math.min(index, items.length - 1));

      setSelectedIndex(safeIndex);

      if (stageRef.current) {
        stageRef.current.scrollTo({
          left: safeIndex * stageRef.current.clientWidth,
          behavior: "smooth",
        });
      }
    },
    [items.length],
  );

  const handleStageScroll = useCallback(() => {
    const stage = stageRef.current;

    if (!stage || !stage.clientWidth) return;

    const index = Math.round(stage.scrollLeft / stage.clientWidth);

    setSelectedIndex((previous) => (previous === index ? previous : index));
  }, []);

  const handleFullscreenTouchStart = (event) => {
    touchStartX.current = event.touches[0].clientX;
  };

  const handleFullscreenTouchEnd = (event) => {
    if (touchStartX.current === null) return;

    const touchEndX = event.changedTouches[0].clientX;
    const difference = touchStartX.current - touchEndX;

    if (Math.abs(difference) > 50) {
      const nextIndex = difference > 0 ? selectedIndex + 1 : selectedIndex - 1;

      const safeIndex = Math.max(0, Math.min(nextIndex, items.length - 1));

      setSelectedIndex(safeIndex);
    }

    touchStartX.current = null;
  };

  /* ========================================
     REINITIALISATION
  ======================================== */

  useEffect(() => {
    setSelectedIndex(0);
    endTriggered.current = false;

    if (stageRef.current) {
      stageRef.current.scrollTo({
        left: 0,
        behavior: "auto",
      });
    }
  }, [items.length, modelUrl]);

  /* ========================================
     FIN DE GALERIE
  ======================================== */

  useEffect(() => {
    if (
      selectedIndex === items.length - 1 &&
      items.length > 0 &&
      !endTriggered.current
    ) {
      endTriggered.current = true;
      onReachEnd?.();
    }

    if (selectedIndex < items.length - 1) {
      endTriggered.current = false;
    }
  }, [selectedIndex, items.length, onReachEnd]);

  /* ========================================
     VERROUILLAGE DU SCROLL EN PLEIN ECRAN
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

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsFullscreen(false);
      }

      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        goTo(selectedIndex + 1);
      }

      if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        goTo(selectedIndex - 1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      Object.assign(body.style, previousBodyStyles);
      Object.assign(html.style, previousHtmlStyles);

      window.scrollTo(0, scrollY);

      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isFullscreen, selectedIndex, goTo]);

  /* ========================================
     CONTENU PLEIN ECRAN
  ======================================== */

  const renderFullscreenContent = () => {
    if (!activeItem) return null;

    if (activeItem.type === "3d") {
      return (
        <FullscreenModel>
          <ModelViewer
            key={`fullscreen-${activeItem.url}`}
            url={activeItem.url}
          />
        </FullscreenModel>
      );
    }

    if (activeItem.type === "video") {
      return (
        <FullscreenVideo
          key={`fullscreen-video-${activeItem.url}`}
          src={activeItem.url}
          autoPlay
          playsInline
          muted
          loop
          preload="auto"
        />
      );
    }

    return (
      <FullscreenImage
        src={activeItem.url}
        alt={activeItem.title || "Photo du produit"}
        draggable={false}
      />
    );
  };

  /* ========================================
     CONTENU DES SLIDES
  ======================================== */

  const renderSlide = (item, index) => {
    if (item.type === "3d") {
      return (
        <ModelStage>
          <ModelViewer key={`model-${item.url}`} url={item.url} />
        </ModelStage>
      );
    }

    if (item.type === "video") {
      return (
        <ProductVideo
          key={item.url}
          src={item.url}
          playsInline
          muted
          loop
          autoPlay={selectedIndex === index}
          preload={selectedIndex === index ? "auto" : "none"}
        />
      );
    }

    return (
      <ProductImage
        key={item.url}
        src={item.url}
        alt={item.title || "Photo du produit"}
        onClick={() => setIsFullscreen(true)}
        draggable={false}
        loading={index === 0 ? "eager" : "lazy"}
      />
    );
  };

  /* ========================================
     GALERIE VIDE
  ======================================== */

  if (!items.length) return null;

  /* ========================================
     AFFICHAGE
  ======================================== */

  return (
    <Wrapper>
      <Gallery>
        <Stage ref={stageRef} onScroll={handleStageScroll}>
          {items.map((item, index) => (
            <Slide key={`${item.type}-${item.url}-${index}`}>
              {renderSlide(item, index)}
            </Slide>
          ))}
        </Stage>

        {items.length > 1 && (
          <ProgressTrack>
            <ProgressFill $progress={progress} />
          </ProgressTrack>
        )}

        <Controls>
          <IconButton
            type="button"
            onClick={() => setIsFullscreen(true)}
            aria-label="Ouvrir en plein écran"
          >
            <FiMaximize2 size={18} />
          </IconButton>
        </Controls>
      </Gallery>

      {isFullscreen &&
        createPortal(
          <Fullscreen onClick={() => setIsFullscreen(false)}>
            <FullscreenContent
              onClick={(event) => event.stopPropagation()}
              onTouchStart={handleFullscreenTouchStart}
              onTouchEnd={handleFullscreenTouchEnd}
            >
              {renderFullscreenContent()}
            </FullscreenContent>

            <CloseButton
              type="button"
              onClick={() => setIsFullscreen(false)}
              aria-label="Fermer le plein écran"
            >
              <FiX size={21} />
            </CloseButton>

            {items.length > 1 && (
              <ProgressTrack>
                <ProgressFill $progress={progress} />
              </ProgressTrack>
            )}
          </Fullscreen>,
          document.body,
        )}
    </Wrapper>
  );
}
