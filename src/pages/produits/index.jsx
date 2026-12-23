
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import styled from "styled-components";

import AddToCartBar from "../../components/AddToCartBar";
import ProductImages from "../../components/ProductImages";
import Comments from "../../components/Comments";
import Recommendations from "../../components/Recommendations";
import { LoaderWrapper, Loader } from "../../Utils/Rotate";
import ProductDescription from "../../components/ProductDescription";
import ProductDetailsInfo from "../../components/ProductDetailsInfo";

// ======================================================
// COULEURS DE L'AMBIANCE
// ======================================================

const COLOR_THEMES = {
  bleu: { background: "#dceafa", foreground: "#171717", muted: "#555", border: "rgba(0,0,0,.12)" },
  blue: { background: "#dceafa", foreground: "#171717", muted: "#555", border: "rgba(0,0,0,.12)" },
  noir: { background: "#202020", foreground: "#ffffff", muted: "#cccccc", border: "rgba(255,255,255,.2)" },
  black: { background: "#202020", foreground: "#ffffff", muted: "#cccccc", border: "rgba(255,255,255,.2)" },
  blanc: { background: "#f4f4f1", foreground: "#171717", muted: "#666", border: "rgba(0,0,0,.12)" },
  white: { background: "#f4f4f1", foreground: "#171717", muted: "#666", border: "rgba(0,0,0,.12)" },
  beige: { background: "#e9dfd0", foreground: "#29251f", muted: "#665e53", border: "rgba(0,0,0,.12)" },
  marron: { background: "#dfc9b4", foreground: "#302319", muted: "#6d5948", border: "rgba(0,0,0,.12)" },
  brown: { background: "#dfc9b4", foreground: "#302319", muted: "#6d5948", border: "rgba(0,0,0,.12)" },
  rouge: { background: "#f1dada", foreground: "#321c1c", muted: "#765454", border: "rgba(0,0,0,.12)" },
  red: { background: "#f1dada", foreground: "#321c1c", muted: "#765454", border: "rgba(0,0,0,.12)" },
  vert: { background: "#dce8dc", foreground: "#1d2b20", muted: "#536456", border: "rgba(0,0,0,.12)" },
  green: { background: "#dce8dc", foreground: "#1d2b20", muted: "#536456", border: "rgba(0,0,0,.12)" },
  rose: { background: "#f1dfe5", foreground: "#38242b", muted: "#745763", border: "rgba(0,0,0,.12)" },
  pink: { background: "#f1dfe5", foreground: "#38242b", muted: "#745763", border: "rgba(0,0,0,.12)" },
  gris: { background: "#e2e2e2", foreground: "#202020", muted: "#626262", border: "rgba(0,0,0,.12)" },
  grey: { background: "#e2e2e2", foreground: "#202020", muted: "#626262", border: "rgba(0,0,0,.12)" },
  gray: { background: "#e2e2e2", foreground: "#202020", muted: "#626262", border: "rgba(0,0,0,.12)" },
};

const getColorTheme = (color) => {
  const normalized = String(
    typeof color === "object" ? color?.name || color?.value || "" : color || ""
  ).trim().toLowerCase();

  return (
    COLOR_THEMES[normalized] || {
      background: "#eaeaea",
      foreground: "#202020",
      muted: "#666666",
      border: "rgba(0,0,0,.12)",
    }
  );
};

// ======================================================
// DESIGN
// ======================================================

const PageWrapper = styled.main`
  width: 100%;
  min-height: 100vh;
  background: #fff;
  color: #171717;

  * {
    box-sizing: border-box;
  }
`;

const ProductLayout = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
  align-items: start;
  width: 100%;

  @media (max-width: 850px) {
    display: flex;
    flex-direction: column;
  }
`;

const GalleryColumn = styled.section`
  position: sticky;
  top: 0;
  width: 100%;
  height: 100svh;
  min-height: 550px;
  overflow: hidden;
  background: #f7f7f7;

  > * {
    width: 100%;
    height: 100%;
  }

  @media (max-width: 850px) {
    position: relative;
    height: auto;
    min-height: 0;
    aspect-ratio: 4 / 5;
  }
`;

// ======================================================
// ZONE DYNAMIQUE SELON LA COULEUR
// ======================================================

const ColorAtmosphere = styled.section`
  width: 100%;
  min-height: 100svh;
  padding: clamp(28px, 5vw, 66px);
  background: ${({ $background }) => $background};
  color: ${({ $foreground }) => $foreground};

  transition:
    background-color 550ms cubic-bezier(.22, 1, .36, 1),
    color 350ms ease;

  @media (max-width: 850px) {
    min-height: auto;
    padding: 32px 22px 45px;
  }
`;

const ProductHeader = styled.header`
  padding-bottom: 28px;
  border-bottom: 1px solid ${({ $border }) => $border};
`;

const ProductName = styled.h1`
  margin: 0 0 13px;
  font-family: Georgia, "Times New Roman", serif;
  font-size: clamp(30px, 3.5vw, 48px);
  font-weight: 400;
  line-height: 1.12;
  letter-spacing: -1.2px;
  color: inherit;
`;

const ProductPrice = styled.div`
  font-size: 14px;
  font-weight: 500;
  letter-spacing: .5px;
  color: inherit;
`;

const ProductBadge = styled.span`
  display: inline-block;
  margin-bottom: 18px;
  padding: 7px 10px;
  border: 1px solid ${({ $border }) => $border};
  color: inherit;
  font-size: 9px;
  letter-spacing: 1.5px;
  text-transform: uppercase;
`;

const IntroSection = styled.section`
  padding: 30px 0;
  border-bottom: 1px solid ${({ $border }) => $border};
`;

const Eyebrow = styled.div`
  margin-bottom: 17px;
  color: ${({ $muted }) => $muted};
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 2px;
  text-transform: uppercase;
`;

const PurchaseSection = styled.section`
  width: 100%;
  padding: 30px 0;
  border-bottom: 1px solid ${({ $border }) => $border};

  > * {
    width: 100%;
  }
`;

const DetailsSection = styled.section`
  padding: 30px 0 10px;
`;

const AdditionalSections = styled.section`
  width: 100%;
  padding: 75px clamp(22px, 6vw, 100px);
  background: #fff;
  color: #171717;
`;

const ContentSection = styled.section`
  width: 100%;
  max-width: 1100px;
  margin: 0 auto 85px;

  &:last-child {
    margin-bottom: 0;
  }
`;

const SectionTitle = styled.h2`
  margin: 0 0 30px;
  font-family: Georgia, "Times New Roman", serif;
  font-size: clamp(27px, 3vw, 38px);
  font-weight: 400;
  letter-spacing: -.7px;
`;

const SectionEyebrow = styled.div`
  margin-bottom: 14px;
  color: #999;
  font-size: 9px;
  letter-spacing: 2px;
  text-transform: uppercase;
`;

const ErrorMessage = styled.div`
  min-height: 100svh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 15px;
  padding: 25px;
  text-align: center;

  h2 {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 30px;
    font-weight: 400;
  }

  p {
    color: #888;
    font-size: 13px;
  }
`;

const AddedFeedback = styled.div`
  position: fixed;
  z-index: 100;
  right: 22px;
  bottom: 24px;
  padding: 14px 20px;
  background: #171717;
  color: #fff;
  font-size: 12px;
  letter-spacing: .3px;
  box-shadow: 0 8px 30px rgba(0,0,0,.13);
  animation: appear .3s ease both;

  @keyframes appear {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @media (max-width: 600px) {
    right: 12px;
    bottom: 12px;
    left: 12px;
    text-align: center;
  }
`;

// ======================================================
// PAGE PRODUIT
// ======================================================

export default function Produit() {
  const { id } = useParams();

  const [produit, setProduit] = useState(null);
  const [videos, setVideos] = useState([]);

  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const [loading, setLoading] = useState(true);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const colorTheme = getColorTheme(selectedColor);

  // ======================================================
  // CHARGEMENT DU PRODUIT ET DES VIDÉOS
  // ======================================================

  useEffect(() => {
    let active = true;

    async function fetchProduit() {
      setLoading(true);
      setProduit(null);
      setVideos([]);
      setSelectedColor(null);
      setSelectedSize(null);
      setQuantity(1);

      const API_URL = import.meta.env.VITE_API_URL;

      try {
        const [productResult, videosResult] = await Promise.all([
          fetch(`${API_URL}/api/produits/${id}`),
          fetch(`${API_URL}/api/videos/produits`).catch(() => null),
        ]);

        if (!productResult.ok) {
          throw new Error("Erreur lors du chargement du produit");
        }

        const data = await productResult.json();

        let videosData = [];

        if (videosResult?.ok) {
          const response = await videosResult.json();
          videosData = response?.videos || [];
        }

        if (!active) return;

        setProduit(data);
        setSelectedSize(data.tailles?.[0] || null);
        setSelectedColor(data.couleurs?.[0] || null);

        const productVideos = videosData
          .filter((video) => {
            const videoProductId =
              typeof video.produitId === "object"
                ? video.produitId?._id || video.produitId?.id
                : video.produitId;

            return (
              video?.url &&
              String(videoProductId) === String(data._id)
            );
          })
          .map((video) => ({
            ...video,
            url: (() => {
              try {
                return new URL(
                  video.url,
                  API_URL || window.location.origin
                ).href;
              } catch {
                return video.url;
              }
            })(),
          }));

        setVideos(productVideos);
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
  // CONFIRMATION D'AJOUT AU PANIER
  // ======================================================

  useEffect(() => {
    if (!addedFeedback) return;

    const timer = window.setTimeout(() => {
      setAddedFeedback(false);
    }, 2600);

    return () => window.clearTimeout(timer);
  }, [addedFeedback]);

  // ======================================================
  // SEO DYNAMIQUE ET DONNÉES STRUCTURÉES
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

    setMeta('meta[name="description"]', "name", "description", description);
    setMeta('meta[property="og:title"]', "property", "og:title", title);
    setMeta('meta[property="og:description"]', "property", "og:description", description);
    setMeta('meta[property="og:url"]', "property", "og:url", productUrl);

    if (mainImage?.url) {
      setMeta(
        'meta[property="og:image"]',
        "property",
        "og:image",
        new URL(mainImage.url, BASE_URL).href
      );
    }

    let canonical = document.head.querySelector('link[rel="canonical"]');

    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }

    canonical.href = productUrl;

    const stockVariations = produit.stockParVariation || {};

    const variationStock = Object.values(stockVariations).reduce(
      (total, tailles) =>
        total +
        Object.values(tailles || {}).reduce(
          (sum, amount) => sum + Number(amount || 0),
          0
        ),
      0
    );

    const hasVariationStock = Object.keys(stockVariations).length > 0;

    const totalStock = hasVariationStock
      ? variationStock
      : Number(produit.stock || 0);

    let availability = "https://schema.org/OutOfStock";

    if (produit.precommande && produit.disponible !== false) {
      availability = "https://schema.org/PreOrder";
    } else if (produit.disponible !== false && totalStock > 0) {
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
      category: `${produit.genre || ""} ${produit.categorie || ""}`.trim(),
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
  // ÉTATS DE CHARGEMENT ET ERREUR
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
      <ProductLayout>
        <GalleryColumn>
          <ProductImages
            images={orderedImages}
            videos={videos}
            model3D={produit.model3D}
          />
        </GalleryColumn>

        <ColorAtmosphere
          $background={colorTheme.background}
          $foreground={colorTheme.foreground}
          $muted={colorTheme.muted}
          $border={colorTheme.border}
        >
          <ProductHeader $border={colorTheme.border}>
            {badgeLabel && (
              <ProductBadge $border={colorTheme.border}>
                {badgeLabel}
              </ProductBadge>
            )}

            <ProductName>{produit.title}</ProductName>

            <ProductPrice>
              {formattedPrice} FCFA
            </ProductPrice>
          </ProductHeader>

          <IntroSection $border={colorTheme.border}>
            <Eyebrow $muted={colorTheme.muted}>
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
              sizeGuide={produit.sizeGuide || []}
            />
          </IntroSection>

          <PurchaseSection $border={colorTheme.border}>
            <Eyebrow $muted={colorTheme.muted}>
              Votre sélection
            </Eyebrow>

            <AddToCartBar
              produit={produit}
              selectedColor={selectedColor}
              setSelectedColor={setSelectedColor}
              selectedSize={selectedSize}
              setSelectedSize={setSelectedSize}
              quantity={quantity}
              setQuantity={setQuantity}
              onAdded={() => setAddedFeedback(true)}
            />
          </PurchaseSection>

          <DetailsSection>
            <Eyebrow $muted={colorTheme.muted}>
              Détails du produit
            </Eyebrow>

            <ProductDetailsInfo details={produit.details} />
          </DetailsSection>
        </ColorAtmosphere>
      </ProductLayout>

      <AdditionalSections>
        <ContentSection>
          <SectionEyebrow>Votre expérience</SectionEyebrow>

          <SectionTitle>Les avis clients</SectionTitle>

          <Comments
            commentaires={produit.commentaires}
            produitId={produit._id}
            userId={localStorage.getItem("userId")}
          />
        </ContentSection>

        <ContentSection>
          <SectionEyebrow>Notre sélection</SectionEyebrow>

          <SectionTitle>Vous pourriez aimer</SectionTitle>

          <Recommendations currentId={produit._id} />
        </ContentSection>
      </AdditionalSections>

      {addedFeedback && (
        <AddedFeedback>
          Produit ajouté au panier
        </AddedFeedback>
      )}
    </PageWrapper>
  );
}
