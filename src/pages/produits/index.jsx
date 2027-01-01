
import { useState, useEffect, useMemo, useCallback } from "react";
import { useParams } from "react-router-dom";
import styled from "styled-components";

import AddToCartBar from "../../components/AddToCartBar";
import ProductImages from "../../components/ProductImages";
import Comments from "../../components/Comments";
import Recommendations from "../../components/Recommendations";
import { LoaderWrapper, Loader } from "../../Utils/Rotate";
import ProductDescription from "../../components/ProductDescription";
import ProductDetailsInfo from "../../components/ProductDetailsInfo";
import { useState, useEffect, useLayoutEffect, useMemo, useCallback } from "react";
import { useParams, useNavigationType } from "react-router-dom";
// ======================================================
// CONFIGURATION
// ======================================================

const API_URL = String(import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const SEO_BASE_URL = "https://www.numa.luxe";

const DEFAULT_THEME = {
  background: "#eaeaea",
  foreground: "#202020",
  muted: "#666666",
  border: "rgba(0, 0, 0, 0.13)",
};

// Couleurs connues : français, anglais et variantes courantes.
const COLOR_THEMES = {
  bleu: "#dceafa",
  bleue: "#dceafa",
  blue: "#dceafa",
  marine: "#dce4ef",
  navy: "#dce4ef",
  "bleu marine": "#dce4ef",
  "bleu ciel": "#e0eff8",
  "bleu clair": "#e0eff8",
  "bleu foncé": "#cbd8e9",
  ciel: "#e0eff8",
  sky: "#e0eff8",
  turquoise: "#d9eeeb",
  cyan: "#d9eeeb",

  noir: "#252525",
  noire: "#252525",
  black: "#252525",
  charcoal: "#333333",
  anthracite: "#393939",
  graphite: "#414141",

  blanc: "#f4f4f1",
  blanche: "#f4f4f1",
  white: "#f4f4f1",
  ivoire: "#eee9dc",
  ivory: "#eee9dc",
  crème: "#eee8d9",
  creme: "#eee8d9",
  cream: "#eee8d9",
  écru: "#e9e2d2",
  ecru: "#e9e2d2",
  offwhite: "#f0eee8",

  beige: "#e9dfd0",
  sable: "#e8ddc9",
  sand: "#e8ddc9",
  camel: "#dfc6a8",
  taupe: "#d6cabe",
  nude: "#ead7ca",

  marron: "#dfc9b4",
  brun: "#dfc9b4",
  brown: "#dfc9b4",
  chocolat: "#d7c0ad",
  chocolate: "#d7c0ad",
  cognac: "#dfc0a0",
  caramel: "#e4c5a3",

  rouge: "#f1dada",
  red: "#f1dada",
  bordeaux: "#e5d1d6",
  burgundy: "#e5d1d6",
  wine: "#e5d1d6",
  grenat: "#e5d1d6",

  rose: "#f1dfe5",
  pink: "#f1dfe5",
  blush: "#f1dfe5",
  poudré: "#f1dfe5",
  poudre: "#f1dfe5",

  vert: "#dce8dc",
  verte: "#dce8dc",
  green: "#dce8dc",
  olive: "#e0e0cf",
  kaki: "#e0e0cf",
  khaki: "#e0e0cf",
  sauge: "#dce5dc",
  sage: "#dce5dc",
  émeraude: "#d6e5dc",
  emeraude: "#d6e5dc",

  gris: "#e2e2e2",
  grise: "#e2e2e2",
  gray: "#e2e2e2",
  grey: "#e2e2e2",
  argent: "#e9e9e9",
  silver: "#e9e9e9",

  jaune: "#f0e8ce",
  yellow: "#f0e8ce",
  moutarde: "#e9dfc2",
  mustard: "#e9dfc2",
  orange: "#f0dfd0",
  corail: "#f0dcd4",
  coral: "#f0dcd4",

  violet: "#e5dfee",
  purple: "#e5dfee",
  lilas: "#e8dfee",
  lavender: "#e8dfee",
  lavande: "#e8dfee",

  denim: "#dce5ed",
  jean: "#dce5ed",
};

// ======================================================
// OUTILS DE NORMALISATION
// ======================================================

function getColorName(color) {
  if (!color) return "";

  if (typeof color === "string") {
    return color.trim();
  }

  if (typeof color === "object") {
    return String(
      color.name ??
      color.nom ??
      color.label ??
      color.value ??
      color.couleur ??
      color.color ??
      ""
    ).trim();
  }

  return String(color).trim();
}

function getColorCode(color) {
  if (!color || typeof color !== "object") return "";

  const possibleValues = [
    color.hex,
    color.hexCode,
    color.codeHex,
    color.colorCode,
    color.code,
    color.background,
    color.value,
    color.color,
  ];

  return (
    possibleValues.find(
      (value) =>
        typeof value === "string" &&
        /^(#([0-9a-f]{3,8})|rgb|hsl)/i.test(value.trim())
    ) || ""
  );
}

function normalizeColorName(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[_-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function parseColor(color) {
  if (!color) return null;

  const value = String(color).trim();

  // HEX : #RGB, #RRGGBB, #RRGGBBAA
  const hex = value.match(/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i);

  if (hex) {
    let raw = hex[1];

    if (raw.length === 3) {
      raw = raw.split("").map((char) => char + char).join("");
    }

    return [
      parseInt(raw.slice(0, 2), 16),
      parseInt(raw.slice(2, 4), 16),
      parseInt(raw.slice(4, 6), 16),
    ];
  }

  // RGB / RGBA
  const rgb = value.match(
    /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/i
  );

  if (rgb) {
    return [
      Math.min(255, Number(rgb[1])),
      Math.min(255, Number(rgb[2])),
      Math.min(255, Number(rgb[3])),
    ];
  }

  return null;
}

function getReadableTheme(background) {
  const rgb = parseColor(background);

  if (!rgb) {
    return {
      background,
      foreground: "#202020",
      muted: "#666666",
      border: "rgba(0,0,0,.15)",
    };
  }

  const luminance = rgb
    .map((value) => {
      const channel = value / 255;

      return channel <= 0.04045
        ? channel / 12.92
        : Math.pow((channel + 0.055) / 1.055, 2.4);
    })
    .reduce(
      (total, value, index) =>
        total + value * [0.2126, 0.7152, 0.0722][index],
      0
    );

  const isDark = luminance < 0.32;

  return {
    background,
    foreground: isDark ? "#ffffff" : "#202020",
    muted: isDark ? "rgba(255,255,255,.72)" : "#666666",
    border: isDark
      ? "rgba(255,255,255,.22)"
      : "rgba(0,0,0,.13)",
  };
}

function getColorTheme(color) {
  const name = normalizeColorName(getColorName(color));
  const customCode = getColorCode(color);

  if (customCode) {
    return getReadableTheme(customCode);
  }

  if (COLOR_THEMES[name]) {
    return getReadableTheme(COLOR_THEMES[name]);
  }

  // Accepte aussi directement une couleur hex ou RGB.
  if (parseColor(name)) {
    return getReadableTheme(name);
  }

  return DEFAULT_THEME;
}

// ======================================================
// OUTILS API
// ======================================================

function getAbsoluteUrl(url, base = API_URL || SEO_BASE_URL) {
  if (!url || typeof url !== "string") return "";

  try {
    return new URL(url, base).href;
  } catch {
    return "";
  }
}

function getProductVideos(response, productId) {
  const videos = Array.isArray(response)
    ? response
    : response?.videos ||
      response?.data?.videos ||
      response?.data ||
      [];

  if (!Array.isArray(videos)) return [];

  return videos
    .filter((video) => {
      if (!video?.url || !video?.produitId) return false;

      const linkedProductId =
        typeof video.produitId === "object"
          ? video.produitId._id ||
            video.produitId.id ||
            video.produitId.produitId
          : video.produitId;

      return String(linkedProductId) === String(productId);
    })
    .map((video) => ({
      ...video,
      url: getAbsoluteUrl(video.url),
    }))
    .filter((video) => Boolean(video.url));
}

function getProductStock(product) {
  const variations = product?.stockParVariation;

  if (
    variations &&
    typeof variations === "object" &&
    Object.keys(variations).length > 0
  ) {
    return Object.values(variations).reduce((total, sizes) => {
      if (!sizes || typeof sizes !== "object") return total;

      return (
        total +
        Object.values(sizes).reduce(
          (sum, quantity) => sum + Math.max(0, Number(quantity) || 0),
          0
        )
      );
    }, 0);
  }

  return Math.max(0, Number(product?.stock) || 0);
}

function formatPrice(price) {
  const amount = Number(price);

  if (!Number.isFinite(amount)) return "Prix indisponible";

  return new Intl.NumberFormat("fr-FR", {
    maximumFractionDigits: 0,
  }).format(amount);
}

function getSafeUserId() {
  try {
    return localStorage.getItem("userId") || null;
  } catch {
    return null;
  }
}

// ======================================================
// DESIGN GLOBAL
// ======================================================

const PageWrapper = styled.main`
  width: 100%;
  min-height: 100vh;
  background: #ffffff;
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

// ======================================================
// GALERIE
// ======================================================

const GalleryColumn = styled.section`
  position: sticky;
  top: 0;
  width: 100%;
  height: 100svh;
  min-height: 500px;
  overflow: hidden;
  background: #f5f5f5;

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
// ZONE D'AMBIANCE DYNAMIQUE
// ======================================================

const ColorAtmosphere = styled.section`
  width: 100%;
  min-width: 0;
  min-height: 100svh;
  padding: clamp(25px, 4.5vw, 64px);

  background: ${({ $background }) => $background};
  color: ${({ $foreground }) => $foreground};

  transition:
    background-color 550ms cubic-bezier(.22, 1, .36, 1),
    color 350ms ease;

  @media (max-width: 850px) {
    min-height: auto;
    padding: 32px 22px 45px;
  }

  @media (max-width: 400px) {
    padding-right: 17px;
    padding-left: 17px;
  }
`;

const ProductHeader = styled.header`
  padding-bottom: 27px;
  border-bottom: 1px solid ${({ $border }) => $border};
`;

const ProductBadge = styled.span`
  display: inline-flex;
  align-items: center;
  margin-bottom: 20px;
  padding: 7px 10px;

  border: 1px solid ${({ $border }) => $border};
  color: inherit;

  font-size: 9px;
  font-weight: 500;
  letter-spacing: 1.5px;
  text-transform: uppercase;
`;

const ProductName = styled.h1`
  margin: 0 0 15px;

  font-family: Georgia, "Times New Roman", serif;
  font-size: clamp(29px, 3.5vw, 48px);
  font-weight: 400;
  line-height: 1.12;
  letter-spacing: -1.2px;
  overflow-wrap: anywhere;
`;

const ProductPrice = styled.div`
  font-size: 14px;
  font-weight: 500;
  letter-spacing: .4px;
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
  min-width: 0;
  padding: 30px 0;
  border-bottom: 1px solid ${({ $border }) => $border};

  > * {
    max-width: 100%;
  }
`;

const DetailsSection = styled.section`
  padding: 30px 0 10px;
`;

const AdditionalSections = styled.section`
  width: 100%;
  padding: 75px clamp(22px, 6vw, 100px);
  background: #ffffff;
  color: #171717;

  @media (max-width: 600px) {
    padding: 55px 20px;
  }
`;

const ContentSection = styled.section`
  width: 100%;
  max-width: 1100px;
  margin: 0 auto 85px;

  &:last-child {
    margin-bottom: 0;
  }
`;

const SectionEyebrow = styled.div`
  margin-bottom: 14px;
  color: #999999;

  font-size: 9px;
  font-weight: 500;
  letter-spacing: 2px;
  text-transform: uppercase;
`;

const SectionTitle = styled.h2`
  margin: 0 0 30px;

  font-family: Georgia, "Times New Roman", serif;
  font-size: clamp(27px, 3vw, 38px);
  font-weight: 400;
  letter-spacing: -.7px;
`;

// ======================================================
// ÉTATS DE PAGE
// ======================================================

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
    margin: 0;
    font-family: Georgia, "Times New Roman", serif;
    font-size: 30px;
    font-weight: 400;
  }

  p {
    max-width: 380px;
    color: #888888;
    font-size: 13px;
    line-height: 1.7;
  }

  button {
    margin-top: 12px;
    padding: 13px 22px;
    border: 1px solid #171717;
    background: #171717;
    color: #ffffff;
    font-size: 11px;
    cursor: pointer;
    transition: opacity .2s ease;

    &:hover {
      opacity: .8;
    }
  }
`;

const AddedFeedback = styled.div`
  position: fixed;
  z-index: 100;
  right: 22px;
  bottom: 24px;

  max-width: calc(100vw - 32px);
  padding: 14px 20px;

  background: #171717;
  color: #ffffff;

  font-size: 12px;
  letter-spacing: .3px;
  box-shadow: 0 8px 30px rgba(0,0,0,.13);

  animation: feedbackAppear .3s ease both;

  @keyframes feedbackAppear {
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
    max-width: none;
    text-align: center;
  }
`;

// ======================================================
// SEO
// ======================================================

function updateMeta(selector, attribute, key, content) {
  if (!content || typeof document === "undefined") return;

  let element = document.head.querySelector(selector);

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }

  element.setAttribute("content", String(content));
}

function updateCanonical(url) {
  if (!url || typeof document === "undefined") return;

  let canonical = document.head.querySelector(
    'link[rel="canonical"]'
  );

  if (!canonical) {
    canonical = document.createElement("link");
    canonical.rel = "canonical";
    document.head.appendChild(canonical);
  }

  canonical.href = url;
}

function cleanDescription(description) {
  return String(description || "")
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 300);
}

function buildProductStructuredData(product, productUrl, description) {
  const images = (Array.isArray(product.images) ? product.images : [])
    .map((image) => getAbsoluteUrl(image?.url, SEO_BASE_URL))
    .filter(Boolean);

  const stock = getProductStock(product);

  let availability = "https://schema.org/OutOfStock";

  if (product.precommande && product.disponible !== false) {
    availability = "https://schema.org/PreOrder";
  } else if (product.disponible !== false && stock > 0) {
    availability = "https://schema.org/InStock";
  }

  const price = Number(product.price);

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: String(product.title || "Produit NUMA"),
    description,
    image: images,
    sku: String(product._id),
    brand: {
      "@type": "Brand",
      name: "NUMA",
    },

    ...(product.genre || product.categorie
      ? {
          category: [product.genre, product.categorie]
            .filter(Boolean)
            .join(" "),
        }
      : {}),

    ...(Number(product.averageRating) > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: Number(product.averageRating),
            bestRating: 5,
          },
        }
      : {}),

    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "XOF",
      ...(Number.isFinite(price) ? { price } : {}),
      availability,
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "Organization",
        name: "NUMA",
        url: SEO_BASE_URL,
      },
    },
  };
}

function useProductSEO(product) {
  useEffect(() => {
    if (!product?._id) return;

    const productUrl = `${SEO_BASE_URL}/produit/${encodeURIComponent(
      product._id
    )}`;

    const title = `${product.title || "Produit"} | NUMA`;

    const description = cleanDescription(
      product.description ||
        `${product.title || "Cette pièce"} — Découvrez cette pièce NUMA et commandez en ligne en Côte d'Ivoire.`
    );

    const mainImage =
      product.images?.find((image) => image?.isMain) ||
      product.images?.[0];

    const imageUrl = getAbsoluteUrl(mainImage?.url, SEO_BASE_URL);

    document.title = title;

    updateMeta('meta[name="description"]', "name", "description", description);
    updateMeta('meta[property="og:type"]', "property", "og:type", "product");
    updateMeta('meta[property="og:site_name"]', "property", "og:site_name", "NUMA");
    updateMeta('meta[property="og:title"]', "property", "og:title", title);
    updateMeta('meta[property="og:description"]', "property", "og:description", description);
    updateMeta('meta[property="og:url"]', "property", "og:url", productUrl);
    updateMeta('meta[name="twitter:card"]', "name", "twitter:card", "summary_large_image");
    updateMeta('meta[name="twitter:title"]', "name", "twitter:title", title);
    updateMeta('meta[name="twitter:description"]', "name", "twitter:description", description);

    if (imageUrl) {
      updateMeta('meta[property="og:image"]', "property", "og:image", imageUrl);
      updateMeta('meta[name="twitter:image"]', "name", "twitter:image", imageUrl);
    }

    updateCanonical(productUrl);

    const structuredData = buildProductStructuredData(
      product,
      productUrl,
      description
    );

    let jsonLd = document.getElementById("numa-product-jsonld");

    if (!jsonLd) {
      jsonLd = document.createElement("script");
      jsonLd.id = "numa-product-jsonld";
      jsonLd.type = "application/ld+json";
      document.head.appendChild(jsonLd);
    }

    jsonLd.textContent = JSON.stringify(structuredData);

    return () => {
      const currentJsonLd = document.getElementById("numa-product-jsonld");

      if (currentJsonLd) {
        currentJsonLd.remove();
      }
    };
  }, [product]);
}

// ======================================================
// COMPOSANT PRINCIPAL
// ======================================================

export default function Produit() {
  const { id } = useParams();
const navigationType = useNavigationType();
  const [produit, setProduit] = useState(null);
  const [videos, setVideos] = useState([]);

  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [addedFeedback, setAddedFeedback] = useState(false);
  // Remonte en haut une fois le produit affiché (sauf au retour arrière).
useLayoutEffect(() => {
  if (!loading && navigationType !== "POP") {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }
}, [id, loading, navigationType]);

  // Thème calculé directement à partir de la couleur sélectionnée.
  const colorTheme = useMemo(
    () => getColorTheme(selectedColor),
    [selectedColor]
  );

  // SEO dynamique.
  useProductSEO(produit);

  // ======================================================
  // CHARGEMENT DU PRODUIT
  // ======================================================

  useEffect(() => {
    if (!id) {
      setProduit(null);
      setLoading(false);
      setError("Identifiant du produit manquant.");
      return;
    }

    if (!API_URL) {
      setProduit(null);
      setLoading(false);
      setError("L'adresse de l'API est manquante dans la configuration.");
      return;
    }

    const controller = new AbortController();
    let active = true;

    async function fetchProduct() {
      setLoading(true);
      setError("");
      setProduit(null);
      setVideos([]);
      setSelectedColor(null);
      setSelectedSize(null);
      setQuantity(1);

      const productRequest = fetch(
        `${API_URL}/api/produits/${encodeURIComponent(id)}`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
          signal: controller.signal,
        }
      );

      // Les vidéos sont facultatives : leur indisponibilité
      // ne doit pas empêcher l'affichage du produit.
      const videosRequest = fetch(
        `${API_URL}/api/videos/produits`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
          signal: controller.signal,
        }
      ).catch(() => null);

      try {
        const [productResponse, videosResponse] = await Promise.all([
          productRequest,
          videosRequest,
        ]);

        if (!productResponse.ok) {
          if (productResponse.status === 404) {
            throw new Error("Ce produit n'existe pas ou n'est plus disponible.");
          }

          throw new Error(
            `Impossible de charger le produit (erreur ${productResponse.status}).`
          );
        }

        const responseData = await productResponse.json();

        const productData =
          responseData?.produit ||
          responseData?.product ||
          responseData?.data?.produit ||
          responseData?.data ||
          responseData;

        if (
          !productData ||
          typeof productData !== "object" ||
          !productData._id
        ) {
          throw new Error("Les données reçues pour ce produit sont invalides.");
        }

        let videosData = [];

        if (videosResponse?.ok) {
          try {
            videosData = await videosResponse.json();
          } catch {
            videosData = [];
          }
        }

        if (!active) return;

        const normalizedProduct = {
          ...productData,
          images: Array.isArray(productData.images)
            ? productData.images.filter((image) => image?.url)
            : [],
          tailles: Array.isArray(productData.tailles)
            ? productData.tailles
            : [],
          couleurs: Array.isArray(productData.couleurs)
            ? productData.couleurs
            : [],
          details: productData.details ?? [],
          commentaires: Array.isArray(productData.commentaires)
            ? productData.commentaires
            : [],
          sizeGuide: Array.isArray(productData.sizeGuide)
            ? productData.sizeGuide
            : [],
        };

        setProduit(normalizedProduct);

        // Les valeurs initiales sont les premières variations disponibles.
        setSelectedColor(normalizedProduct.couleurs[0] ?? null);
        setSelectedSize(normalizedProduct.tailles[0] ?? null);

        setVideos(
          getProductVideos(videosData, normalizedProduct._id)
        );
      } catch (fetchError) {
        if (!active || fetchError.name === "AbortError") return;

        console.error("Erreur chargement produit :", fetchError);

        setProduit(null);
        setVideos([]);
        setError(
          fetchError.message ||
            "Une erreur est survenue pendant le chargement du produit."
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchProduct();

    return () => {
      active = false;
      controller.abort();
    };
  }, [id, retryCount]);

  // ======================================================
  // CONFIRMATION AJOUT AU PANIER
  // ======================================================

  const handleProductAdded = useCallback(() => {
    setAddedFeedback(true);
  }, []);

  useEffect(() => {
    if (!addedFeedback) return undefined;

    const timer = window.setTimeout(() => {
      setAddedFeedback(false);
    }, 2600);

    return () => window.clearTimeout(timer);
  }, [addedFeedback]);

  // ======================================================
  // DONNÉES CALCULÉES
  // ======================================================

  const orderedImages = useMemo(() => {
    if (!produit?.images?.length) return [];

    const mainImage =
      produit.images.find((image) => image?.isMain) ||
      produit.images[0];

    return [
      mainImage,
      ...produit.images.filter((image) => image !== mainImage),
    ].filter(Boolean);
  }, [produit]);

  const productUrl = produit?._id
    ? `${SEO_BASE_URL}/produit/${encodeURIComponent(produit._id)}`
    : "";

  const badgeLabel =
    produit?.badge ||
    (produit?.isNew ? "Nouveau" : "");

  const formattedPrice = formatPrice(produit?.price);

  const totalStock = useMemo(
    () => getProductStock(produit),
    [produit]
  );

  // ======================================================
  // CHARGEMENT
  // ======================================================

  if (loading) {
  return (
    <div data-scroll-ready="false">
      <LoaderWrapper>
        <Loader />
      </LoaderWrapper>
    </div>
  );
}

  // ======================================================
  // ERREUR
  // ======================================================

  if (!produit) {
    return (
      <PageWrapper>
        <ErrorMessage role="alert">
          <h2>Produit indisponible</h2>

          <p>
            {error ||
              "Ce produit est momentanément indisponible. Réessaie dans quelques instants."}
          </p>

          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Réessayer
          </button>
        </ErrorMessage>
      </PageWrapper>
    );
  }

  // ======================================================
  // AFFICHAGE
  // ======================================================

  return (
    <PageWrapper>
      <ProductLayout>
        {/* GALERIE PRODUIT */}

        <GalleryColumn>
          <ProductImages
            images={orderedImages}
            videos={videos}
            model3D={produit.model3D || null}
          />
        </GalleryColumn>

        {/* ZONE DYNAMIQUE SELON LA COULEUR */}

        <ColorAtmosphere
          $background={colorTheme.background}
          $foreground={colorTheme.foreground}
        >
          {/* IDENTITÉ DU PRODUIT */}

          <ProductHeader $border={colorTheme.border}>
            {badgeLabel && (
              <ProductBadge $border={colorTheme.border}>
                {badgeLabel}
              </ProductBadge>
            )}

            <ProductName>
              {produit.title || "Produit NUMA"}
            </ProductName>

            <ProductPrice>
              {formattedPrice} FCFA
            </ProductPrice>
          </ProductHeader>

          {/* DESCRIPTION */}

          <IntroSection $border={colorTheme.border}>
            <Eyebrow $muted={colorTheme.muted}>
              À propos de cette pièce
            </Eyebrow>

            <ProductDescription
              description={produit.description || ""}
              quantity={quantity}
              productName={produit.title || ""}
              price={produit.price}
              selectedColor={selectedColor}
              selectedSize={selectedSize}
              productUrl={productUrl}
              sizeGuide={produit.sizeGuide}
            />
          </IntroSection>

          {/* ACHAT */}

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
              onAdded={handleProductAdded}
            />
          </PurchaseSection>

          {/* DÉTAILS */}

          <DetailsSection>
            <Eyebrow $muted={colorTheme.muted}>
              Détails du produit
            </Eyebrow>

            <ProductDetailsInfo
              details={produit.details}
            />
          </DetailsSection>
        </ColorAtmosphere>
      </ProductLayout>

      {/* AVIS ET RECOMMANDATIONS */}

      <AdditionalSections>
        <ContentSection>
          <SectionEyebrow>
            Votre expérience
          </SectionEyebrow>

          <SectionTitle>
            Les avis clients
          </SectionTitle>

          <Comments
            commentaires={produit.commentaires}
            produitId={produit._id}
            userId={getSafeUserId()}
          />
        </ContentSection>

        <ContentSection>
          <SectionEyebrow>
            Notre sélection
          </SectionEyebrow>

          <SectionTitle>
            Vous pourriez aimer
          </SectionTitle>

          <Recommendations
            currentId={produit._id}
          />
        </ContentSection>
      </AdditionalSections>

      {/* CONFIRMATION */}

      {addedFeedback && (
        <AddedFeedback role="status" aria-live="polite">
          Produit ajouté au panier
        </AddedFeedback>
      )}
    </PageWrapper>
  );
}
