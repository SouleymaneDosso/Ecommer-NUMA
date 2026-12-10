
import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import styled from "styled-components";
import {
  FiArrowLeft,
  FiChevronUp,
  FiChevronDown,
} from "react-icons/fi";

import AddToCartBar from "../../components/AddToCartBar";
import ProductImages from "../../components/ProductImages";
import Comments from "../../components/Comments";
import Recommendations from "../../components/Recommendations";
import { LoaderWrapper, Loader } from "../../Utils/Rotate";
import ProductDescription from "../../components/ProductDescription";
import ProductDetailsInfo from "../../components/ProductDetailsInfo";

// ======================================================
// DESIGN
// ======================================================

const PageWrapper = styled.main`
  width: 100%;
  min-height: 100vh;
  background: #f7f7f5;
  color: #171717;
  overflow: hidden;
  position: relative;

  * {
    box-sizing: border-box;
  }
`;

const GalleryBackground = styled.section`
  position: relative;
  width: 100%;
  height: 100svh;
  min-height: 560px;
  overflow: hidden;
  background: #efeeeb;

  > * {
    width: 100%;
    height: 100%;
  }
`;

const BackButton = styled.button`
  position: absolute;
  z-index: 20;
  top: 22px;
  left: 22px;

  width: 42px;
  height: 42px;

  display: flex;
  align-items: center;
  justify-content: center;

  border: 1px solid rgba(255, 255, 255, 0.65);
  border-radius: 50%;

  background: rgba(255, 255, 255, 0.85);
  color: #171717;

  cursor: pointer;
  backdrop-filter: blur(12px);

  transition: background 0.2s ease;

  svg {
    font-size: 18px;
  }

  &:hover {
    background: #fff;
  }

  @media (max-width: 600px) {
    top: 15px;
    left: 15px;
    width: 38px;
    height: 38px;
  }
`;

// ======================================================
// BOTTOM SHEET
// ======================================================

const Sheet = styled.section`
  position: fixed;
  z-index: 30;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);

  width: 100%;
  max-width: 1100px;

  height: ${({ $height }) => `${$height}px`};

  display: flex;
  flex-direction: column;

  background: #fff;
  border-radius: 22px 22px 0 0;

  box-shadow: 0 -8px 45px rgba(0, 0, 0, 0.08);

  overflow: hidden;

  transition: ${({ $dragging }) =>
    $dragging ? "none" : "height 0.32s cubic-bezier(0.22, 1, 0.36, 1)"};

  will-change: height;

  @media (max-width: 600px) {
    border-radius: 20px 20px 0 0;
  }
`;

const SheetHandleArea = styled.div`
  flex-shrink: 0;
  width: 100%;

  padding: 13px 24px 15px;

  display: flex;
  flex-direction: column;
  align-items: center;

  background: #fff;
  cursor: grab;
  touch-action: none;
  user-select: none;

  &:active {
    cursor: grabbing;
  }
`;

const Handle = styled.div`
  width: 38px;
  height: 4px;
  border-radius: 20px;
  background: #d5d5d2;
  margin-bottom: 17px;
`;

const SheetSummary = styled.div`
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
`;

const SummaryText = styled.div`
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const ProductName = styled.h1`
  margin: 0;
  color: #171717;

  font-family: Georgia, "Times New Roman", serif;
  font-size: clamp(20px, 2.4vw, 28px);
  font-weight: 400;
  line-height: 1.2;
  letter-spacing: -0.5px;

  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const ProductPrice = styled.span`
  color: #555;
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0.4px;
`;

const SheetArrow = styled.button`
  flex-shrink: 0;
  width: 38px;
  height: 38px;

  display: flex;
  align-items: center;
  justify-content: center;

  border: 1px solid #eaeae7;
  border-radius: 50%;
  background: #fff;
  color: #222;

  cursor: pointer;

  transition: background 0.2s ease;

  svg {
    font-size: 18px;
  }

  &:hover {
    background: #f5f5f2;
  }
`;

const SheetContent = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;

  padding: 0 34px 50px;

  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;

  scrollbar-width: thin;
  scrollbar-color: #ddd transparent;

  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: #ddd;
    border-radius: 10px;
  }

  @media (max-width: 600px) {
    padding: 0 20px 35px;
  }
`;

const Intro = styled.div`
  padding: 12px 0 24px;
  border-bottom: 1px solid #eeeeeb;
`;

const Eyebrow = styled.div`
  margin-bottom: 13px;

  color: #999;
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 2px;
  text-transform: uppercase;
`;

const Badge = styled.span`
  display: inline-flex;
  align-items: center;

  padding: 6px 10px;
  margin-bottom: 13px;

  background: ${({ $type }) =>
    $type === "promo" ? "#f5efe7" : "#edf1ec"};

  color: ${({ $type }) =>
    $type === "promo" ? "#98734e" : "#58705c"};

  font-size: 9px;
  letter-spacing: 1.3px;
  text-transform: uppercase;
`;

const DescriptionSection = styled.div`
  padding: 23px 0;
  border-bottom: 1px solid #eeeeeb;
`;

const SectionLabel = styled.div`
  margin-bottom: 15px;

  color: #999;
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 2px;
  text-transform: uppercase;
`;

const PurchaseSection = styled.div`
  padding: 24px 0;
  border-bottom: 1px solid #eeeeeb;
`;

const DetailsSection = styled.div`
  padding: 24px 0;
  border-bottom: 1px solid #eeeeeb;
`;

const MoreSections = styled.div`
  padding-top: 35px;
`;

const ContentSection = styled.section`
  margin-bottom: 48px;
`;

const SectionTitle = styled.h2`
  margin: 0 0 22px;

  font-family: Georgia, "Times New Roman", serif;
  font-size: 27px;
  font-weight: 400;
  letter-spacing: -0.5px;
  color: #171717;
`;

const ErrorMessage = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 15px;
  padding: 25px;
  text-align: center;

  h2 {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 28px;
    font-weight: 400;
  }

  p {
    color: #888;
    font-size: 13px;
  }
`;

// ======================================================
// COMPONENT
// ======================================================

export default function Produit() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [produit, setProduit] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  // Niveaux du Bottom Sheet
  const [sheetLevel, setSheetLevel] = useState("collapsed");
  const [sheetHeight, setSheetHeight] = useState(190);
  const [windowHeight, setWindowHeight] = useState(
    typeof window !== "undefined" ? window.innerHeight : 800
  );
  const [isDragging, setIsDragging] = useState(false);

  const dragStartY = useRef(0);
  const dragStartHeight = useRef(0);
  const currentHeight = useRef(190);
  const hasMoved = useRef(false);

  const sheetRef = useRef(null);

  // ------------------------------------------------------
  // DIMENSIONS DES TROIS NIVEAUX
  // ------------------------------------------------------

  const getSnapPoints = useCallback(() => {
    const height =
      typeof window !== "undefined" ? window.innerHeight : windowHeight;

    return {
      collapsed: 190,
      half: Math.round(height * 0.56),
      expanded: Math.round(height * 0.9),
    };
  }, [windowHeight]);

  const setLevel = useCallback(
    (level) => {
      const points = getSnapPoints();
      const nextHeight = points[level];

      currentHeight.current = nextHeight;
      setSheetHeight(nextHeight);
      setSheetLevel(level);

      if (sheetRef.current) {
        sheetRef.current.scrollTo({
          top: 0,
          behavior: "smooth",
        });
      }
    },
    [getSnapPoints]
  );

  // ------------------------------------------------------
  // CHARGEMENT PRODUIT
  // ------------------------------------------------------

  useEffect(() => {
    let active = true;

    async function fetchProduit() {
      setLoading(true);
      setProduit(null);

      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_URL}/api/produits/${id}`
        );

        if (!res.ok) {
          throw new Error("Erreur lors du chargement du produit");
        }

        const data = await res.json();

        if (!active) return;

        setProduit(data);
        setSelectedSize(data.tailles?.[0] || null);
        setSelectedColor(data.couleurs?.[0] || null);
        setQuantity(1);
      } catch (error) {
        console.error("Erreur produit :", error);

        if (active) {
          setProduit(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchProduit();

    return () => {
      active = false;
    };
  }, [id]);

  // ------------------------------------------------------
  // RESPONSIVE
  // ------------------------------------------------------

  useEffect(() => {
    const handleResize = () => {
      setWindowHeight(window.innerHeight);

      const points = {
        collapsed: 190,
        half: Math.round(window.innerHeight * 0.56),
        expanded: Math.round(window.innerHeight * 0.9),
      };

      const nextHeight = points[sheetLevel] || points.collapsed;

      currentHeight.current = nextHeight;
      setSheetHeight(nextHeight);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [sheetLevel]);

  // Réinitialisation lors d'un changement de produit
  useEffect(() => {
    setSheetLevel("collapsed");
    setSheetHeight(190);
    currentHeight.current = 190;
  }, [id]);

  // ------------------------------------------------------
  // GESTION DU SWIPE
  // ------------------------------------------------------

  const handlePointerDown = (event) => {
    dragStartY.current = event.clientY;
    dragStartHeight.current = currentHeight.current;
    hasMoved.current = false;

    setIsDragging(true);

    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handlePointerMove = (event) => {
    if (!isDragging) return;

    const delta = dragStartY.current - event.clientY;

    if (Math.abs(delta) > 5) {
      hasMoved.current = true;
    }

    const points = getSnapPoints();

    const nextHeight = Math.max(
      points.collapsed,
      Math.min(points.expanded, dragStartHeight.current + delta)
    );

    currentHeight.current = nextHeight;
    setSheetHeight(nextHeight);
  };

  const handlePointerUp = () => {
    if (!isDragging) return;

    setIsDragging(false);

    const points = getSnapPoints();
    const current = currentHeight.current;

    const distances = {
      collapsed: Math.abs(current - points.collapsed),
      half: Math.abs(current - points.half),
      expanded: Math.abs(current - points.expanded),
    };

    const nearestLevel = Object.keys(distances).reduce((nearest, level) =>
      distances[level] < distances[nearest] ? level : nearest
    );

    setLevel(nearestLevel);
  };

  const handleHandleClick = () => {
    // Évite de déclencher le clic après un vrai geste de glissement.
    if (hasMoved.current) {
      hasMoved.current = false;
      return;
    }

    if (sheetLevel === "collapsed") {
      setLevel("half");
    } else if (sheetLevel === "half") {
      setLevel("expanded");
    } else {
      setLevel("collapsed");
    }
  };

  // ------------------------------------------------------
  // ÉTATS
  // ------------------------------------------------------

  if (loading) {
    return (
      <LoaderWrapper>
        <Loader />
      </LoaderWrapper>
    );
  }

  if (!produit) {
    return (
      <PageWrapper>
        <ErrorMessage>
          <h2>Produit introuvable</h2>
          <p>Ce produit n'est malheureusement pas disponible.</p>
        </ErrorMessage>
      </PageWrapper>
    );
  }

  // ------------------------------------------------------
  // DONNÉES PRODUIT
  // ------------------------------------------------------

  const mainImage =
    produit.images?.find((img) => img.isMain) ||
    produit.images?.[0];

  const orderedImages = produit.images
    ? [
        mainImage,
        ...produit.images.filter((img) => img !== mainImage),
      ].filter(Boolean)
    : [];

  const productUrl =
    `${window.location.origin}/produit/${produit._id}`;

  const badgeType =
    produit.badge === "promo" ? "promo" : "new";

  const badgeLabel =
    produit.badge ||
    (produit.isNew ? "Nouveau" : "");

  const formattedPrice = Number(produit.price || 0).toLocaleString(
    "fr-FR"
  );

  // ------------------------------------------------------
  // AFFICHAGE
  // ------------------------------------------------------

  return (
    <PageWrapper>
      {/* PHOTOS EN ARRIÈRE-PLAN */}

      <GalleryBackground>
        <ProductImages
          images={orderedImages}
          model3D={produit.model3D}
        />

        <BackButton
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Retour"
        >
          <FiArrowLeft />
        </BackButton>
      </GalleryBackground>

      {/* BOTTOM SHEET */}

      <Sheet
        ref={undefined}
        $height={sheetHeight}
        $dragging={isDragging}
      >
        {/* POIGNÉE ET RÉSUMÉ */}

        <SheetHandleArea
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onClick={handleHandleClick}
          role="button"
          tabIndex={0}
          aria-label="Faire glisser pour afficher les informations du produit"
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              handleHandleClick();
            }
          }}
        >
          <Handle />

          <SheetSummary>
            <SummaryText>
              <ProductName>{produit.title}</ProductName>

              <ProductPrice>
                {formattedPrice} FCFA
              </ProductPrice>
            </SummaryText>

            {sheetLevel === "expanded" ? (
              <SheetArrow
                type="button"
                onPointerDown={(event) => event.stopPropagation()}
                onClick={(event) => {
                  event.stopPropagation();
                  setLevel("half");
                }}
                aria-label="Réduire"
              >
                <FiChevronDown />
              </SheetArrow>
            ) : (
              <SheetArrow
                type="button"
                onPointerDown={(event) => event.stopPropagation()}
                onClick={(event) => {
                  event.stopPropagation();

                  if (sheetLevel === "collapsed") {
                    setLevel("half");
                  } else {
                    setLevel("expanded");
                  }
                }}
                aria-label="Développer"
              >
                <FiChevronUp />
              </SheetArrow>
            )}
          </SheetSummary>
        </SheetHandleArea>

        {/* CONTENU DÉFILANT */}

        <SheetContent ref={sheetRef}>
          <Intro>
            {badgeLabel && (
              <Badge $type={badgeType}>
                {badgeLabel}
              </Badge>
            )}

            <Eyebrow>
              À propos de cette pièce
            </Eyebrow>

            <ProductDescription
              description={produit.description}
              quantity={quantity}
              productName={produit.title}
              price={produit.price}
              selectedColor={selectedColor}
              selectedSize={selectedSize}
              productUrl={productUrl}
            />
          </Intro>

          <PurchaseSection>
            <SectionLabel>
              Votre sélection
            </SectionLabel>

            <AddToCartBar
              produit={produit}
              selectedColor={selectedColor}
              setSelectedColor={setSelectedColor}
              selectedSize={selectedSize}
              setSelectedSize={setSelectedSize}
              quantity={quantity}
              setQuantity={setQuantity}
            />
          </PurchaseSection>

          <DetailsSection>
            <SectionLabel>
              Détails du produit
            </SectionLabel>

            <ProductDetailsInfo details={produit.details} />
          </DetailsSection>

          <MoreSections>
            <ContentSection>
              <Eyebrow>
                Votre expérience
              </Eyebrow>

              <SectionTitle>
                Les avis clients
              </SectionTitle>

              <Comments
                commentaires={produit.commentaires}
                produitId={produit._id}
                userId={localStorage.getItem("userId")}
              />
            </ContentSection>

            <ContentSection>
              <Eyebrow>
                Notre sélection
              </Eyebrow>

              <SectionTitle>
                Vous pourriez aimer
              </SectionTitle>

              <Recommendations currentId={produit._id} />
            </ContentSection>
          </MoreSections>
        </SheetContent>
      </Sheet>
    </PageWrapper>
  );
}
