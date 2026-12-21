
import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import styled from "styled-components";
import { FiArrowLeft, FiChevronUp } from "react-icons/fi";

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
  height: 100svh;
  min-height: 100svh;
  background: #fff;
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
  height: calc(100svh - 190px);
  min-height: 0;
  overflow: hidden;
  background: #fff;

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

  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.92);
  color: #171717;

  cursor: pointer;
  backdrop-filter: blur(12px);
  transition: background 0.2s ease;

  svg {
    font-size: 18px;
  }

  &:hover {
    background: #171717;
    color: #fff;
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
  max-height: 94svh;
  height: ${({ $height }) => `${$height}px`};

  display: flex;
  flex-direction: column;

  background: #fff;
  border-radius: 0;
  box-shadow: 0 -8px 35px rgba(0, 0, 0, 0.07);
  overflow: hidden;

  transition: ${({ $dragging }) =>
    $dragging
      ? "none"
      : "height 420ms cubic-bezier(0.22, 1, 0.36, 1)"};

  will-change: height;
`;

const SheetHandleArea = styled.div`
  flex-shrink: 0;
  width: 100%;
  padding: 15px 28px 17px;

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
  height: 3px;
  background: #999;
  border-radius: 3px;
  margin-bottom: 17px;
`;

const HandleHint = styled.div`
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 9px;

  color: #888;
  font-size: 9px;
  letter-spacing: 1px;
  text-transform: uppercase;

  svg {
    font-size: 12px;
  }
`;

const SheetContent = styled.div`
  flex: 1;
  min-height: 0;

  overflow-y: auto;
  overflow-x: hidden;

  padding: 30px 34px 60px;

  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  touch-action: pan-y;

  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  @media (max-width: 600px) {
    padding: 30px 20px 45px;
  }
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

const Intro = styled.div`
  padding: 12px 0 24px;
  border-bottom: 1px solid #eee;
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

  background: #f5f5f5;
  color: #333;
  border: 1px solid #e8e8e8;

  font-size: 9px;
  letter-spacing: 1.3px;
  text-transform: uppercase;
`;

const PurchaseSection = styled.div`
  padding: 24px 0;
  border-bottom: 1px solid #eee;
`;

const DetailsSection = styled.div`
  padding: 24px 0;
  border-bottom: 1px solid #eee;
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

const SectionLabel = styled.div`
  margin-bottom: 15px;
  color: #999;
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 2px;
  text-transform: uppercase;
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

  const [sheetLevel, setSheetLevel] = useState("collapsed");
  const [sheetHeight, setSheetHeight] = useState(190);
  const [isDragging, setIsDragging] = useState(false);

  const currentHeight = useRef(190);
  const sheetRef = useRef(null);

  // Drag de la poignée
  const draggingRef = useRef(false);
  const dragStartY = useRef(0);
  const dragStartHeight = useRef(190);

  // Geste tactile sur le contenu
  const touchStartY = useRef(0);
  const touchStartHeight = useRef(190);
  const touchMode = useRef(null);
  const touchActive = useRef(false);

  // Scroll souris / trackpad
  const wheelTimer = useRef(null);

  // ======================================================
  // SEO DYNAMIQUE — PAGE PRODUIT NUMA
  // ======================================================

  useEffect(() => {
    if (!produit) return;

    const BASE_URL = "https://www.numa.luxe";
    const productUrl = `${BASE_URL}/produit/${produit._id}`;

    const description = (
      produit.description ||
      `${produit.title} — Découvrez cette pièce NUMA et commandez en ligne en Côte d'Ivoire.`
    )
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 300);

    const title = `${produit.title} | NUMA`;

    const mainImage =
      produit.images?.find((img) => img.isMain) ||
      produit.images?.[0];

    const imageUrls = (produit.images || [])
      .map((img) => img?.url)
      .filter(Boolean)
      .map((url) => {
        try {
          return new URL(url, BASE_URL).href;
        } catch {
          return null;
        }
      })
      .filter(Boolean);

    document.title = title;

    const setMeta = (selector, attribute, value, content) => {
      let element = document.head.querySelector(selector);

      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attribute, value);
        document.head.appendChild(element);
      }

      element.setAttribute("content", content);
    };

    setMeta(
      'meta[name="description"]',
      "name",
      "description",
      description
    );

    setMeta(
      'meta[property="og:title"]',
      "property",
      "og:title",
      title
    );

    setMeta(
      'meta[property="og:description"]',
      "property",
      "og:description",
      description
    );

    setMeta(
      'meta[property="og:url"]',
      "property",
      "og:url",
      productUrl
    );

    if (mainImage?.url) {
      setMeta(
        'meta[property="og:image"]',
        "property",
        "og:image",
        new URL(mainImage.url, BASE_URL).href
      );
    }

    let canonical = document.head.querySelector(
      'link[rel="canonical"]'
    );

    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }

    canonical.href = productUrl;

    // Stock des variations
    const stockVariations = produit.stockParVariation || {};

    const variationStock = Object.values(stockVariations).reduce(
      (total, tailles) =>
        total +
        Object.values(tailles || {}).reduce(
          (sum, quantity) => sum + Number(quantity || 0),
          0
        ),
      0
    );

    const hasVariationStock =
      Object.keys(stockVariations).length > 0;

    const totalStock = hasVariationStock
      ? variationStock
      : Number(produit.stock || 0);

    let availability = "https://schema.org/OutOfStock";

    if (produit.precommande && produit.disponible !== false) {
      availability = "https://schema.org/PreOrder";
    } else if (
      produit.disponible !== false &&
      totalStock > 0
    ) {
      availability = "https://schema.org/InStock";
    }

    const structuredData = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: produit.title,
      description,
      image: imageUrls,
      sku: String(produit._id),

      brand: {
        "@type": "Brand",
        name: "NUMA",
      },

      category: `${produit.genre} ${produit.categorie}`,

      ...(produit.averageRating > 0 && {
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: produit.averageRating,
          bestRating: 5,
        },
      }),

      offers: {
        "@type": "Offer",
        url: productUrl,
        priceCurrency: "XOF",
        price: Number(produit.price),
        availability,
        itemCondition: "https://schema.org/NewCondition",
        seller: {
          "@type": "Organization",
          name: "NUMA",
          url: BASE_URL,
        },
      },
    };

    let jsonLd = document.getElementById("numa-product-jsonld");

    if (!jsonLd) {
      jsonLd = document.createElement("script");
      jsonLd.id = "numa-product-jsonld";
      jsonLd.type = "application/ld+json";
      document.head.appendChild(jsonLd);
    }

    jsonLd.textContent = JSON.stringify(structuredData);
  }, [produit]);

  // ======================================================
  // NIVEAUX DU PANNEAU
  // ======================================================

  const getSnapPoints = useCallback(() => {
    const height = window.innerHeight;

    return {
      collapsed: 190,
      half: Math.round(height * 0.56),
      expanded: Math.round(height * 0.9),
    };
  }, []);

  const updateSheetHeight = useCallback(
    (height) => {
      const points = getSnapPoints();

      const nextHeight = Math.max(
        points.collapsed,
        Math.min(points.expanded, height)
      );

      currentHeight.current = nextHeight;
      setSheetHeight(nextHeight);
    },
    [getSnapPoints]
  );

  const snapToNearest = useCallback(() => {
    const points = getSnapPoints();
    const current = currentHeight.current;

    const levels = [
      { name: "collapsed", height: points.collapsed },
      { name: "half", height: points.half },
      { name: "expanded", height: points.expanded },
    ];

    const nearest = levels.reduce((best, level) =>
      Math.abs(current - level.height) <
      Math.abs(current - best.height)
        ? level
        : best
    );

    currentHeight.current = nearest.height;
    setSheetHeight(nearest.height);
    setSheetLevel(nearest.name);
  }, [getSnapPoints]);

  const setLevel = useCallback(
    (level) => {
      const points = getSnapPoints();
      const nextHeight = points[level];

      if (!nextHeight) return;

      currentHeight.current = nextHeight;
      setSheetHeight(nextHeight);
      setSheetLevel(level);
    },
    [getSnapPoints]
  );

  // ======================================================
  // OUVERTURE DU PANNEAU DEPUIS LA DERNIÈRE PHOTO
  // ======================================================

  const handleGalleryEnd = useCallback(() => {
    setLevel("half");
  }, [setLevel]);

  // ======================================================
  // CHARGEMENT PRODUIT
  // ======================================================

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

  // ======================================================
  // REDIMENSIONNEMENT
  // ======================================================

  useEffect(() => {
    const handleResize = () => {
      const points = getSnapPoints();
      const nextHeight = points[sheetLevel] || points.collapsed;

      currentHeight.current = nextHeight;
      setSheetHeight(nextHeight);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [sheetLevel, getSnapPoints]);

  // ======================================================
  // RÉINITIALISATION PRODUIT
  // ======================================================

  useEffect(() => {
    setSheetLevel("collapsed");
    setSheetHeight(190);
    currentHeight.current = 190;

    if (sheetRef.current) {
      sheetRef.current.scrollTop = 0;
    }
  }, [id]);

  // ======================================================
  // NETTOYAGE
  // ======================================================

  useEffect(() => {
    return () => {
      if (wheelTimer.current) {
        window.clearTimeout(wheelTimer.current);
      }
    };
  }, []);

  // ======================================================
  // DRAG SUR LA POIGNÉE
  // ======================================================

  const handlePointerDown = (event) => {
    draggingRef.current = true;
    setIsDragging(true);

    dragStartY.current = event.clientY;
    dragStartHeight.current = currentHeight.current;

    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handlePointerMove = (event) => {
    if (!draggingRef.current) return;

    const delta = dragStartY.current - event.clientY;

    updateSheetHeight(dragStartHeight.current + delta);
  };

  const handlePointerUp = () => {
    if (!draggingRef.current) return;

    draggingRef.current = false;
    setIsDragging(false);

    snapToNearest();
  };

  // ======================================================
  // SCROLL SOURIS / TRACKPAD DU PANNEAU
  // ======================================================

  const handleWheel = (event) => {
    const points = getSnapPoints();
    const content = sheetRef.current;

    if (!content) return;

    const direction = event.deltaY;
    const scrollTop = content.scrollTop;

    const canExpand =
      direction > 0 &&
      scrollTop <= 0 &&
      currentHeight.current < points.expanded;

    const canCollapse =
      direction < 0 &&
      scrollTop <= 0 &&
      currentHeight.current > points.collapsed;

    if (!canExpand && !canCollapse) return;

    event.preventDefault();

    updateSheetHeight(
      currentHeight.current + direction * 0.65
    );

    if (wheelTimer.current) {
      window.clearTimeout(wheelTimer.current);
    }

    wheelTimer.current = window.setTimeout(() => {
      snapToNearest();
    }, 160);
  };

  // ======================================================
  // GESTION TACTILE DU PANNEAU
  // ======================================================

  const handleTouchStart = (event) => {
    if (!event.touches?.length) return;

    touchStartY.current = event.touches[0].clientY;
    touchStartHeight.current = currentHeight.current;

    touchMode.current = null;
    touchActive.current = false;
  };

  const handleTouchMove = (event) => {
    if (!event.touches?.length || !sheetRef.current) return;

    const currentY = event.touches[0].clientY;
    const delta = touchStartY.current - currentY;

    const points = getSnapPoints();
    const scrollTop = sheetRef.current.scrollTop;

    if (!touchMode.current) {
      if (
        delta > 0 &&
        scrollTop <= 0 &&
        currentHeight.current < points.expanded
      ) {
        touchMode.current = "sheet";
        touchActive.current = true;
      } else if (
        delta < 0 &&
        scrollTop <= 0 &&
        currentHeight.current > points.collapsed
      ) {
        touchMode.current = "sheet";
        touchActive.current = true;
      } else {
        touchMode.current = "content";
      }
    }

    if (touchMode.current === "content") return;

    if (event.cancelable) {
      event.preventDefault();
    }

    updateSheetHeight(
      touchStartHeight.current + delta
    );
  };

  const handleTouchEnd = () => {
    if (!touchActive.current) {
      touchMode.current = null;
      return;
    }

    touchActive.current = false;
    touchMode.current = null;

    snapToNearest();
  };

  // ======================================================
  // ÉTATS
  // ======================================================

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
          <p>
            Ce produit n'est malheureusement pas disponible.
          </p>
        </ErrorMessage>
      </PageWrapper>
    );
  }

  // ======================================================
  // DONNÉES PRODUIT
  // ======================================================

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

  const badgeLabel =
    produit.badge || (produit.isNew ? "Nouveau" : "");

  const formattedPrice = Number(produit.price || 0)
    .toLocaleString("fr-FR");

  // ======================================================
  // AFFICHAGE
  // ======================================================

  return (
    <PageWrapper>
      <GalleryBackground>
        <ProductImages
          images={orderedImages}
          model3D={produit.model3D}
          onReachEnd={handleGalleryEnd}
        />
      </GalleryBackground>

      <Sheet
        $height={sheetHeight}
        $dragging={isDragging}
      >
        <SheetHandleArea
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          role="button"
          tabIndex={0}
          aria-label="Faire glisser pour afficher les informations du produit"
          onKeyDown={(event) => {
            if (event.key === "ArrowUp") {
              event.preventDefault();

              setLevel(
                sheetLevel === "collapsed"
                  ? "half"
                  : "expanded"
              );
            }

            if (event.key === "ArrowDown") {
              event.preventDefault();

              setLevel(
                sheetLevel === "expanded"
                  ? "half"
                  : "collapsed"
              );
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
          </SheetSummary>

          <HandleHint>
            <FiChevronUp />
            Glisser pour découvrir
          </HandleHint>
        </SheetHandleArea>

        <SheetContent
          ref={sheetRef}
          onWheel={handleWheel}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
        >
          <Intro>
            {badgeLabel && (
              <Badge>
                {badgeLabel}
              </Badge>
            )}

            <Eyebrow>À propos de cette pièce</Eyebrow>

            <ProductDescription
              description={produit.description}
              quantity={quantity}
              productName={produit.title}
              price={produit.price}
              selectedColor={selectedColor}
              selectedSize={selectedSize}
              productUrl={productUrl}
              sizeGuide={produit.sizeGuide || []}
            />
          </Intro>

          <PurchaseSection>
            <SectionLabel>Votre sélection</SectionLabel>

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
            <SectionLabel>Détails du produit</SectionLabel>

            <ProductDetailsInfo details={produit.details} />
          </DetailsSection>

          <MoreSections>
            <ContentSection>
              <Eyebrow>Votre expérience</Eyebrow>

              <SectionTitle>Les avis clients</SectionTitle>

              <Comments
                commentaires={produit.commentaires}
                produitId={produit._id}
                userId={localStorage.getItem("userId")}
              />
            </ContentSection>

            <ContentSection>
              <Eyebrow>Notre sélection</Eyebrow>

              <SectionTitle>Vous pourriez aimer</SectionTitle>

              <Recommendations currentId={produit._id} />
            </ContentSection>
          </MoreSections>
        </SheetContent>
      </Sheet>
    </PageWrapper>
  );
}
