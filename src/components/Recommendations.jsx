import { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";

/* =============================
   SECTION
============================= */

const Section = styled.section`
  width: 100%;
  padding: 2.5rem 0 1.5rem;
  background: #fff;
  color: #171717;
  overflow: hidden;

  @media (max-width: 768px) {
    padding: 1.8rem 0 1rem;
  }
`;

const Container = styled.div`
  width: 100%;
`;

/* =============================
   HEADER
============================= */

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 12px;
  margin-bottom: 1.2rem;

  @media (max-width: 600px) {
    padding: 0 8px;
    margin-bottom: 0.9rem;
  }
`;

const Controls = styled.div`
  display: flex;
  gap: 5px;

  @media (max-width: 600px) {
    display: none;
  }
`;

const ArrowButton = styled.button`
  width: 36px;
  height: 36px;
  border: 1px solid #dedbd5;
  background: #fff;
  color: #171717;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.25s ease;

  &:hover {
    background: #171717;
    border-color: #171717;
    color: #fff;
  }
`;

/* =============================
   CAROUSEL
============================= */

const CarouselViewport = styled.div`
  width: 100%;
  overflow: hidden;
  cursor: grab;
  user-select: none;

  &:active {
    cursor: grabbing;
  }
`;

const Track = styled.div`
  display: flex;
  gap: 10px;
  width: max-content;
  padding: 0 8px 5px;
  will-change: transform;

  @media (max-width: 600px) {
    gap: 7px;
    padding: 0 5px 5px;
  }
`;

/* =============================
   CARD
============================= */

const Card = styled.article`
  flex: 0 0 clamp(190px, 23vw, 290px);
  cursor: pointer;

  @media (max-width: 600px) {
    flex-basis: 64vw;
  }
`;

const ImageWrapper = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 3 / 4;
  overflow: hidden;
  background: #f3f2ef;
`;

const Image = styled.img`
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  transition: transform 0.65s cubic-bezier(0.2, 0.65, 0.3, 1);

  ${Card}:hover & {
    transform: scale(1.045);
  }
`;

const Badge = styled.span`
  position: absolute;
  top: 9px;
  left: 9px;
  padding: 6px 8px;
  background: #fff;
  color: #171717;
  font-size: 0.55rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  font-weight: 600;
`;

/* =============================
   PRODUCT INFO
============================= */

const ProductInfo = styled.div`
  padding-top: 8px;
  display: flex;
  flex-direction: column;
  gap: 3px;
`;

const ProductTitle = styled.h3`
  margin: 0;
  color: #171717;
  font-size: 0.76rem;
  font-weight: 500;
  letter-spacing: 0.045em;
  text-transform: uppercase;
  line-height: 1.4;
`;

const Price = styled.span`
  color: #927653;
  font-size: 0.82rem;
  font-weight: 600;
`;

/* =============================
   COMPONENT
============================= */

export default function Recommendations({ currentId }) {
  const [produits, setProduits] = useState([]);
  const [paused, setPaused] = useState(false);

  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const positionRef = useRef(0);

  const navigate = useNavigate();

  const SPEED = 35;
  const GAP = 10;

  /* =============================
     FETCH
  ============================= */

  useEffect(() => {
    if (!currentId) {
      setProduits([]);
      return;
    }

    const controller = new AbortController();

    const fetchRecommendations = async () => {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_URL}/api/produits/recommandations/${currentId}`,
          { signal: controller.signal },
        );

        if (!res.ok) {
          throw new Error("Erreur recommandations");
        }

        const data = await res.json();

        if (!controller.signal.aborted) {
          const produitsDisponibles = (Array.isArray(data) ? data : []).filter(
            (p) => p.precommande !== true && p.disponible === true,
          );

          setProduits(produitsDisponibles);
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error(err);
        }
      }
    };

    fetchRecommendations();

    return () => controller.abort();
  }, [currentId]);

  /* =============================
     AUTO SCROLL INFINI
  ============================= */

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;

    if (!viewport || !track || produits.length === 0) return;

    let frameId;
    let previousTime = null;
    let isRunning = true;

    const getLoopWidth = () => {
      const firstCard = track.children[0];
      const lastCard = track.children[produits.length - 1];

      if (!firstCard || !lastCard) return 0;

      return lastCard.offsetLeft + lastCard.offsetWidth - firstCard.offsetLeft;
    };

    let loopWidth = getLoopWidth();

    positionRef.current = 0;
    track.style.transform = "translate3d(0, 0, 0)";

    const animate = (time) => {
      if (!isRunning) return;

      if (previousTime === null) {
        previousTime = time;
      }

      const deltaTime = Math.min(time - previousTime, 50);
      previousTime = time;

      if (!paused && loopWidth > 0) {
        positionRef.current += (SPEED * deltaTime) / 1000;

        if (positionRef.current >= loopWidth) {
          positionRef.current -= loopWidth;
        }

        track.style.transform = `translate3d(-${positionRef.current}px, 0, 0)`;
      }

      frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);

    const resizeObserver = new ResizeObserver(() => {
      loopWidth = getLoopWidth();

      if (loopWidth > 0) {
        positionRef.current %= loopWidth;
      }
    });

    resizeObserver.observe(viewport);
    resizeObserver.observe(track);

    return () => {
      isRunning = false;
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
    };
  }, [produits, paused]);

  /* =============================
     NAVIGATION MANUELLE
  ============================= */

  const scrollCarousel = (direction) => {
    const track = trackRef.current;

    if (!track) return;

    const card = track.children[0];

    if (!card) return;

    const distance = card.offsetWidth + GAP;

    const loopWidth = Array.from(track.children)
      .slice(0, produits.length)
      .reduce((total, item, index) => {
        return total + item.offsetWidth + (index === 0 ? 0 : GAP);
      }, 0);

    if (!loopWidth) return;

    positionRef.current =
      (positionRef.current - direction * distance + loopWidth) % loopWidth;

    track.style.transform = `translate3d(-${positionRef.current}px, 0, 0)`;
  };

  /* =============================
     OPEN PRODUCT
  ============================= */

  const openProduct = (id) => {
    navigate(`/produit/${id}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!produits.length) return null;

  const duplicatedProducts = [...produits, ...produits, ...produits];

  return (
    <Section>
      <Container>
        <Header>
          <Controls>
            <ArrowButton
              aria-label="Défiler vers la gauche"
              onClick={() => scrollCarousel(-1)}
            >
              <FiArrowLeft size={17} />
            </ArrowButton>

            <ArrowButton
              aria-label="Défiler vers la droite"
              onClick={() => scrollCarousel(1)}
            >
              <FiArrowRight size={17} />
            </ArrowButton>
          </Controls>
        </Header>

        <CarouselViewport
          ref={viewportRef}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onTouchStart={() => setPaused(true)}
          onTouchEnd={() => setPaused(false)}
          onPointerDown={() => setPaused(true)}
          onPointerUp={() => setPaused(false)}
        >
          <Track ref={trackRef}>
            {duplicatedProducts.map((p, index) => (
              <Card
                key={`${p._id}-${index}`}
                onClick={() => openProduct(p._id)}
              >
                <ImageWrapper>
                  <Image
                    src={p.images?.[0]?.url || "/placeholder.jpg"}
                    alt={p.title || "Produit NUMA"}
                    loading={index < produits.length ? "eager" : "lazy"}
                    draggable="false"
                  />

                  {p.badge && <Badge>{p.badge}</Badge>}
                </ImageWrapper>

                <ProductInfo>
                  <ProductTitle>{p.title || "Article NUMA"}</ProductTitle>

                  <Price>
                    {Number(p.price || 0).toLocaleString("fr-FR")} FCFA
                  </Price>
                </ProductInfo>
              </Card>
            ))}
          </Track>
        </CarouselViewport>
      </Container>
    </Section>
  );
}
