import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useNavigationType, useSearchParams } from "react-router-dom";
import styled, { css, keyframes } from "styled-components";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/$/, "");

const DEBOUNCE_MS = 350;
const TIMEOUT_MS = 12000;
const CACHE_TTL_MS = 5 * 60 * 1000;
const CACHE_MAX = 30;

const GENRES = [
  { value: "", label: "Tous" },
  { value: "homme", label: "Homme" },
  { value: "femme", label: "Femme" },
];

/* ===============================
   CACHE ET SCROLL (hors composant : survivent au retour arrière)
================================ */
const resultsCache = new Map();
const scrollPositions = new Map();

function writeCache(url, data) {
  resultsCache.delete(url);
  resultsCache.set(url, { data, at: Date.now() });
  if (resultsCache.size > CACHE_MAX) resultsCache.delete(resultsCache.keys().next().value);
}

/* ===============================
   HELPERS
================================ */
function buildUrl({ q, categorie, genre, min, max }) {
  const params = new URLSearchParams({ search: q });
  if (categorie) params.set("categorie", categorie);
  if (genre) params.set("genre", genre);
  if (min) params.set("minPrice", min);
  if (max) params.set("maxPrice", max);
  return `${API_URL}/api/produits?${params}`;
}

// Accepte un tableau direct ou { produits: [...] } / { data: [...] }
function toList(payload) {
  const list = Array.isArray(payload) ? payload : payload?.produits ?? payload?.data;
  if (!Array.isArray(list)) throw new Error("Réponse inattendue");
  return list.filter((p) => p && p._id);
}

const cleanPrice = (value) => {
  if (value === null || value.trim() === "") return "";
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? String(n) : "";
};

const formatPrice = (value) => {
  if (value === null || value === undefined || value === "") return "Prix sur demande";
  const n = Number(value);
  return Number.isFinite(n) ? `${n.toLocaleString("fr-FR")} FCFA` : "Prix sur demande";
};

const imageOf = (p) => p.images?.find((img) => img.isMain)?.url || p.images?.[0]?.url;

// Ramène "Homme", "HOMMES", "Unisexe"... à homme / femme / unisex
const normalizeGenre = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/^hommes$/, "homme")
    .replace(/^femmes$/, "femme")
    .replace(/^unisexe$/, "unisex");

const genresOf = (p) => [p.genre ?? p.sexe ?? p.gender].flat().map(normalizeGenre).filter(Boolean);

// Filtre de sécurité : l'API peut ignorer le paramètre "genre"
function filterByGenre(list, genre) {
  // si aucun produit n'indique son genre, on ne peut rien vérifier ici
  if (!genre || !list.some((p) => genresOf(p).length)) return list;
  return list.filter((p) => genresOf(p).includes(genre));
}

function sortProducts(list, sort) {
  const price = (p) => Number(p.price) || 0;
  const sorted = [...list];
  if (sort === "prix-asc") sorted.sort((a, b) => price(a) - price(b));
  if (sort === "prix-desc") sorted.sort((a, b) => price(b) - price(a));
  if (sort === "nom") sorted.sort((a, b) => String(a.title || "").localeCompare(String(b.title || ""), "fr"));
  return sorted;
}

/* ===============================
   HOOKS
================================ */
function useProducts(url) {
  const [state, setState] = useState({ url: null, data: [], error: "" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!url) return;
    const entry = resultsCache.get(url);
    if (entry && Date.now() - entry.at < CACHE_TTL_MS) {
      setState({ url, data: entry.data, error: "" });
      return;
    }

    const controller = new AbortController();
    let cancelled = false;
    const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

    (async () => {
      try {
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = toList(await res.json());
        if (cancelled) return;
        writeCache(url, data);
        setState({ url, data, error: "" });
      } catch (err) {
        if (cancelled) return; // une recherche plus récente a pris le relais
        console.error("Erreur de recherche :", err);
        const error =
          err.name === "AbortError"
            ? "Le serveur met trop de temps à répondre."
            : "Impossible de charger les produits. Vérifiez votre connexion.";
        setState({ url, data: [], error });
      } finally {
        clearTimeout(timeout);
      }
    })();

    return () => {
      cancelled = true;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [url, attempt]);

  const retry = () => {
    setState((s) => ({ ...s, url: null, error: "" }));
    setAttempt((n) => n + 1);
  };

  const cached = url ? resultsCache.get(url) : undefined;
  const isCurrent = state.url === url;
  const error = !cached && isCurrent ? state.error : "";

  return {
    // pendant un chargement, on garde les anciens résultats (pas de clignotement)
    data: !url ? [] : cached ? cached.data : state.data,
    loading: Boolean(url) && !cached && !isCurrent,
    error,
    retry,
  };
}

// Champ saisi localement, recopié dans l'URL après une courte pause
function useDraft(value, commit) {
  const [draft, setDraft] = useState(value);
  const committed = useRef(value);

  // changement venu d'ailleurs (barre de navigation, réinitialisation, retour)
  useEffect(() => {
    if (value !== committed.current) {
      committed.current = value;
      setDraft(value);
    }
  }, [value]);

  const flush = useCallback(
    (next) => {
      const clean = next.trim();
      if (clean === value) return;
      committed.current = clean;
      commit(clean);
    },
    [value, commit]
  );

  useEffect(() => {
    const timer = setTimeout(() => flush(draft), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [draft, flush]);

  return [draft, setDraft, flush];
}

/* ===============================
   STYLES
================================ */
const ink = "#14110f";
const muted = "#6f6a64";
const line = "#e7e2db";
const accent = "#b4552d";

const focusRing = css`
  &:focus-visible {
    outline: 2px solid ${accent};
    outline-offset: 2px;
  }
`;

const Page = styled.main`
  min-height: 100vh;
  background: #fbf9f6;
  color: ${ink};
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;

  *, *::before, *::after { box-sizing: border-box; }

  @media (prefers-reduced-motion: reduce) {
    * { animation: none !important; transition: none !important; }
  }
`;

const Container = styled.div`
  max-width: 1320px;
  margin: 0 auto;
  padding: 32px 24px 64px;

  @media (max-width: 768px) { padding: 16px 12px 48px; }
`;

const Title = styled.h1`
  margin: 0 0 20px;
  font-family: Georgia, "Times New Roman", serif;
  font-size: clamp(1.5rem, 4vw, 2.4rem);
  font-weight: 400;
  overflow-wrap: anywhere;

  em { color: ${accent}; }
`;

const SearchBox = styled.form`
  position: relative;
  max-width: 640px;
  margin-bottom: 20px;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 16px 52px 16px 22px;
  border: 1px solid ${line};
  border-radius: 999px;
  background: #fff;
  color: ${ink};
  font-size: 16px; /* évite le zoom sur iOS */
  outline: none;
  box-shadow: 0 4px 18px rgba(20, 17, 15, 0.05);

  &:focus {
    border-color: ${ink};
    box-shadow: 0 0 0 3px rgba(180, 85, 45, 0.18);
  }

  &::-webkit-search-cancel-button { display: none; }
`;

const ClearButton = styled.button`
  position: absolute;
  top: 7px;
  right: 8px;
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: ${muted};
  font-size: 1.4rem;
  cursor: pointer;
  ${focusRing}
`;

const Suggestions = styled.ul`
  position: absolute;
  z-index: 20;
  top: calc(100% + 8px);
  left: 0;
  right: 0;
  max-height: min(360px, 50vh);
  overflow-y: auto;
  margin: 0;
  padding: 6px;
  list-style: none;
  background: #fff;
  border: 1px solid ${line};
  border-radius: 20px;
  box-shadow: 0 20px 40px rgba(20, 17, 15, 0.12);
`;

const Suggestion = styled.li`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 10px;
  border-radius: 14px;
  cursor: pointer;
  background: ${({ $active }) => ($active ? "#f3eee8" : "transparent")};

  img, i {
    flex: none;
    width: 44px;
    height: 44px;
    border-radius: 10px;
    object-fit: cover;
    background: #f1ece6;
  }

  span {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  small { color: ${muted}; white-space: nowrap; }
`;

const Chips = styled.div`
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 3px;
  margin-bottom: 12px;
`;

const Chip = styled.button`
  flex: none;
  min-height: 40px;
  padding: 8px 18px;
  border-radius: 999px;
  border: 1px solid ${({ $active }) => ($active ? ink : line)};
  background: ${({ $active }) => ($active ? ink : "#fff")};
  color: ${({ $active }) => ($active ? "#fff" : ink)};
  font: inherit;
  cursor: pointer;
  ${focusRing}
`;

const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 0;
  margin-bottom: 20px;
  border-top: 1px solid ${line};
  border-bottom: 1px solid ${line};
`;

const Filters = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;

  @media (max-width: 768px) {
    display: ${({ $open }) => ($open ? "grid" : "none")};
    grid-template-columns: 1fr 1fr;
    width: 100%;
    order: 3;
  }
`;

const control = css`
  min-height: 44px;
  padding: 10px 16px;
  border: 1px solid ${line};
  border-radius: 12px;
  background: #fff;
  color: ${ink};
  font-size: 16px;
  ${focusRing}
`;

const Select = styled.select`
  ${control}
  cursor: pointer;

  @media (max-width: 768px) { grid-column: 1 / -1; width: 100%; }
`;

const PriceInput = styled.input`
  ${control}
  width: 140px;

  @media (max-width: 768px) { width: 100%; min-width: 0; }
`;

const FilterToggle = styled.button`
  ${control}
  display: none;
  cursor: pointer;

  @media (max-width: 768px) { display: block; }
`;

const Meta = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  color: ${muted};
  font-size: 0.9rem;
  margin-left: auto;
`;

const TextButton = styled.button`
  padding: 8px 4px;
  border: 0;
  background: none;
  color: ${accent};
  font: inherit;
  text-decoration: underline;
  cursor: pointer;
  ${focusRing}
`;

const Warning = styled.p`
  margin: -8px 0 16px;
  color: #a32d1c;
  font-size: 0.9rem;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: 28px 20px;
  opacity: ${({ $stale }) => ($stale ? 0.5 : 1)};
  transition: opacity 0.2s;

  @media (max-width: 768px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px 10px;
  }
`;

const ImageBox = styled.div`
  aspect-ratio: 4 / 5;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 16px;
  background: #f1ece6;
  color: ${muted};
  font-size: 0.8rem;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.45s ease;
  }
`;

const Card = styled(Link)`
  display: block;
  min-width: 0;
  color: inherit;
  text-decoration: none;
  border-radius: 16px;
  ${focusRing}

  @media (hover: hover) {
    &:hover img { transform: scale(1.05); }
  }
`;

const ProductTitle = styled.h2`
  margin: 10px 2px 4px;
  font-size: 0.95rem;
  font-weight: 400;
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const Price = styled.p`
  margin: 0 2px;
  font-weight: 700;
`;

const shimmer = keyframes`
  50% { opacity: 0.45; }
`;

const Skeleton = styled.div`
  aspect-ratio: 4 / 5;
  border-radius: 16px;
  background: #eee8e1;
  animation: ${shimmer} 1.2s ease-in-out infinite;
`;

const Empty = styled.div`
  padding: 56px 16px;
  text-align: center;
  color: ${muted};

  strong {
    display: block;
    margin-bottom: 8px;
    color: ${ink};
    font-family: Georgia, serif;
    font-size: 1.3rem;
    font-weight: 400;
  }
`;

/* ===============================
   CARTE PRODUIT
================================ */
function ProductCard({ product, onOpen }) {
  const [broken, setBroken] = useState(false);
  const src = imageOf(product);

  return (
    <Card to={`/produit/${product._id}`} onClick={onOpen}>
      <ImageBox>
        {src && !broken ? (
          <img src={src} alt="" loading="lazy" decoding="async" onError={() => setBroken(true)} />
        ) : (
          "Image indisponible"
        )}
      </ImageBox>
      <ProductTitle>{product.title}</ProductTitle>
      <Price>{formatPrice(product.price)}</Price>
    </Card>
  );
}

/* ===============================
   PAGE
================================ */
export default function Search() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const navigationType = useNavigationType();
  const { search } = useLocation();
  const listId = useId();

  // L'URL est la source de vérité : recherche et filtres survivent au retour
  const q = (params.get("q") || "").trim();
  const categorie = params.get("categorie") || "";
  const genre = params.get("genre") || "";
  const min = cleanPrice(params.get("min"));
  const max = cleanPrice(params.get("max"));
  const sort = params.get("tri") || "";

  const setParam = useCallback(
    (changes) => {
      setParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          Object.entries(changes).forEach(([key, value]) =>
            value ? next.set(key, value) : next.delete(key)
          );
          return next;
        },
        { replace: true }
      );
    },
    [setParams]
  );

  const commitQuery = useCallback((v) => setParam({ q: v, categorie: "" }), [setParam]);
  const commitMin = useCallback((v) => setParam({ min: v }), [setParam]);
  const commitMax = useCallback((v) => setParam({ max: v }), [setParam]);

  const [text, setText, submitText] = useDraft(q, commitQuery);
  const [minText, setMinText] = useDraft(min, commitMin);
  const [maxText, setMaxText] = useDraft(max, commitMax);

  const badRange = min !== "" && max !== "" && Number(min) > Number(max);
  const apiMin = badRange ? "" : min;
  const apiMax = badRange ? "" : max;
  const hasApiFilters = Boolean(categorie || genre || apiMin || apiMax);
  const filterCount = [categorie, genre, min, max].filter(Boolean).length;

  const url = q ? buildUrl({ q, categorie, genre, min: apiMin, max: apiMax }) : null;
  const { data, loading, error, retry } = useProducts(url);

  // Les catégories viennent de la recherche SANS filtre, sinon la liste se vide
  const facets = useProducts(q && hasApiFilters ? buildUrl({ q }) : null);
  const categorySource = hasApiFilters ? facets.data : data;
  const categories = [
    ...new Set([...categorySource.map((p) => p.categorie), categorie].filter(Boolean)),
  ].sort((a, b) => String(a).localeCompare(String(b), "fr"));

  const matching = filterByGenre(data, genre);
  const products = sortProducts(matching, sort);
  const genreUnknown = Boolean(genre) && data.length > 0 && !data.some((p) => genresOf(p).length);

  /* ---------- Suggestions ---------- */
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const suggestions = !loading && text.trim() === q ? matching.slice(0, 5) : [];
  const showList = open && suggestions.length > 0;

  /* ---------- Position de scroll ---------- */
  const saveScroll = () => scrollPositions.set(search, window.scrollY);
  const restored = useRef(false);

  useLayoutEffect(() => {
    if (restored.current || loading) return;
    restored.current = true;
    const y = scrollPositions.get(search);
    if (navigationType !== "POP" || y === undefined) return;
    // après un éventuel « scroll en haut » global de l'application
    requestAnimationFrame(() => window.scrollTo(0, y));
  }, [loading, navigationType, search]);

  const openProduct = (product) => {
    saveScroll();
    navigate(`/produit/${product._id}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      setOpen(false);
      setActive(-1);
    }
    if (!suggestions.length || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
    e.preventDefault();
    setOpen(true);
    const step = e.key === "ArrowDown" ? 1 : -1;
    setActive((i) =>
      i < 0 && step < 0 ? suggestions.length - 1 : (i + step + suggestions.length) % suggestions.length
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (showList && suggestions[active]) return openProduct(suggestions[active]);
    submitText(text);
    setOpen(false);
    document.activeElement?.blur(); // ferme le clavier mobile
  };

  const resetFilters = () => {
    setMinText("");
    setMaxText("");
    setParam({ categorie: "", genre: "", min: "", max: "" });
  };

  const firstLoad = loading && products.length === 0;

  return (
    <Page>
      <Container>
        <Title>
          {q ? <>Résultats pour <em>« {q} »</em></> : "Que cherchez-vous ?"}
        </Title>

        <SearchBox role="search" onSubmit={handleSubmit}>
          <SearchInput
            type="search"
            enterKeyHint="search"
            placeholder="Rechercher un produit…"
            aria-label="Rechercher un produit"
            role="combobox"
            aria-expanded={showList}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={showList && active >= 0 ? `${listId}-${active}` : undefined}
            autoComplete="off"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setOpen(true);
              setActive(-1);
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => setOpen(false)}
            onKeyDown={handleKeyDown}
          />
          {text && (
            <ClearButton
              type="button"
              aria-label="Effacer la recherche"
              onClick={() => {
                setText("");
                submitText("");
              }}
            >
              ×
            </ClearButton>
          )}
          {showList && (
            <Suggestions id={listId} role="listbox" onMouseDown={(e) => e.preventDefault()}>
              {suggestions.map((p, i) => (
                <Suggestion
                  key={p._id}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  $active={i === active}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => openProduct(p)}
                >
                  {imageOf(p) ? <img src={imageOf(p)} alt="" /> : <i />}
                  <span>{p.title}</span>
                  <small>{formatPrice(p.price)}</small>
                </Suggestion>
              ))}
            </Suggestions>
          )}
        </SearchBox>

        {q && (
          <>
            <Chips role="group" aria-label="Genre">
              {GENRES.map((g) => (
                <Chip
                  key={g.label}
                  type="button"
                  $active={genre === g.value}
                  aria-pressed={genre === g.value}
                  onClick={() => setParam({ genre: g.value })}
                >
                  {g.label}
                </Chip>
              ))}
            </Chips>

            <Toolbar>
              <FilterToggle
                type="button"
                aria-expanded={filtersOpen}
                onClick={() => setFiltersOpen((v) => !v)}
              >
                Filtres{filterCount > 0 && ` (${filterCount})`}
              </FilterToggle>

              <Filters $open={filtersOpen}>
                <Select
                  aria-label="Catégorie"
                  value={categorie}
                  onChange={(e) => setParam({ categorie: e.target.value })}
                >
                  <option value="">Toutes les catégories</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </Select>
                <PriceInput
                  type="number"
                  inputMode="numeric"
                  min="0"
                  placeholder="Prix min"
                  aria-label="Prix minimum en FCFA"
                  value={minText}
                  onChange={(e) => setMinText(e.target.value)}
                />
                <PriceInput
                  type="number"
                  inputMode="numeric"
                  min="0"
                  placeholder="Prix max"
                  aria-label="Prix maximum en FCFA"
                  value={maxText}
                  onChange={(e) => setMaxText(e.target.value)}
                />
              </Filters>

              <Meta>
                <span aria-live="polite">
                  {loading ? "Recherche…" : error ? "" : `${products.length} article${products.length > 1 ? "s" : ""}`}
                </span>
                {filterCount > 0 && (
                  <TextButton type="button" onClick={resetFilters}>Réinitialiser</TextButton>
                )}
                <Select aria-label="Trier par" value={sort} onChange={(e) => setParam({ tri: e.target.value })}>
                  <option value="">Pertinence</option>
                  <option value="prix-asc">Prix croissant</option>
                  <option value="prix-desc">Prix décroissant</option>
                  <option value="nom">Nom (A à Z)</option>
                </Select>
              </Meta>
            </Toolbar>

            {genreUnknown && !loading && (
              <Warning role="alert">
                Le genre n'est pas renseigné dans ces résultats : le filtre ne peut pas être vérifié.
              </Warning>
            )}

            {badRange && (
              <Warning role="alert">
                Le prix minimum dépasse le maximum : le filtre de prix n'est pas appliqué.
              </Warning>
            )}
          </>
        )}

        {!q && (
          <Empty>
            <strong>Commencez votre recherche</strong>
            Saisissez le nom d'un produit.
          </Empty>
        )}

        {error && (
          <Empty role="alert">
            <strong>Oups, un problème est survenu</strong>
            {error}
            <div><TextButton type="button" onClick={retry}>Réessayer</TextButton></div>
          </Empty>
        )}

        {firstLoad && (
          <Grid aria-hidden="true">
            {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} />)}
          </Grid>
        )}

        {q && !loading && !error && products.length === 0 && (
          <Empty>
            <strong>Aucun produit trouvé</strong>
            Essayez un autre mot{filterCount > 0 ? " ou retirez les filtres." : "."}
            {filterCount > 0 && (
              <div><TextButton type="button" onClick={resetFilters}>Retirer les filtres</TextButton></div>
            )}
          </Empty>
        )}

        {!error && products.length > 0 && (
          <Grid $stale={loading} aria-busy={loading}>
            {products.map((p) => (
              <ProductCard key={p._id} product={p} onOpen={saveScroll} />
            ))}
          </Grid>
        )}
      </Container>
    </Page>
  );
}