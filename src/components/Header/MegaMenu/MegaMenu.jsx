import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  MegaRoot,
  MegaNav,
  MegaTrigger,
  MegaDirectLink,
  MegaPanel,
  MegaContent,
  MegaHeading,
  MegaCategories,
  MegaCategory,
  MegaSubcategories,
  MegaSubcategoryGrid,
  MegaSubcategoryLink,
  MegaEditorial,
  MegaEditorialOverlay,
  EditorialEyebrow,
  EditorialTitle,
  EditorialLink,
  MegaBottom,
} from "./MegaMenu.styles";

/* =========================
   DONNÉES DU MENU
========================= */

const menuData = {
  Homme: {
    title: "L'univers homme",
    path: "/homme",
    categories: [
      {
        name: "Vêtements",
        editorial: "L'élégance au masculin",
        image:
          "https://images.unsplash.com/photo-1617137968427-85924c800a22?w=1200",
        subcategories: [
          { label: "Toutes les pièces", categorie: "tout" },
          { label: "Hauts", categorie: "haut" },
          { label: "Bas", categorie: "bas" },
        ],
      },
      {
        name: "Robes",
        editorial: "Des pièces pensées pour chaque occasion",
        image:
          "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200",
        subcategories: [{ label: "Toutes les robes", categorie: "robe" }],
      },
      {
        name: "Chaussures",
        editorial: "L'allure jusque dans les détails",
        image:
          "https://images.unsplash.com/photo-1495555961986-6d4c1ecb7be3?w=1200",
        subcategories: [
          { label: "Toutes les chaussures", categorie: "chaussure" },
        ],
      },
    ],
  },

  Femme: {
    title: "L'univers femme",
    path: "/femme",
    categories: [
      {
        name: "Vêtements",
        editorial: "L'élégance au féminin",
        image:
          "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200",
        subcategories: [
          { label: "Toutes les pièces", categorie: "tout" },
          { label: "Hauts", categorie: "haut" },
          { label: "Bas", categorie: "bas" },
          { label: "Robes", categorie: "robe" },
        ],
      },
      {
        name: "Chaussures",
        editorial: "Une allure incomparable",
        image:
          "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=1200",
        subcategories: [
          { label: "Toutes les chaussures", categorie: "chaussure" },
        ],
      },
    ],
  },

  Collections: {
    title: "Nos collections",
    path: "/collections",
    categories: [
      {
        name: "Les nouveautés",
        editorial: "Découvrez les dernières pièces",
        image:
          "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200",
        subcategories: [
          { label: "Nouveautés homme", path: "/homme?collection=new" },
          { label: "Nouveautés femme", path: "/femme?collection=new" },
        ],
      },
      {
        name: "Les promotions",
        editorial: "Les pièces sélectionnées à découvrir",
        image:
          "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200",
        subcategories: [
          { label: "Promotions homme", path: "/homme?collection=promo" },
          { label: "Promotions femme", path: "/femme?collection=promo" },
        ],
      },
      {
        name: "Les essentiels",
        editorial: "Les indispensables NUMA",
        image:
          "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200",
        subcategories: [
          { label: "Toutes les pièces homme", path: "/homme" },
          { label: "Toutes les pièces femme", path: "/femme" },
        ],
      },
    ],
  },
};

/* =========================
   COMPOSANT
========================= */

function MegaMenu({ isdark = false, navLinks = [] }) {
  const location = useLocation();
  const rootRef = useRef(null);

  const [activeMenu, setActiveMenu] = useState(null);
  const [activeCategory, setActiveCategory] = useState(null);

  const currentMenu = activeMenu ? menuData[activeMenu] : null;

  const selectedCategory =
    currentMenu?.categories.find(
      (category) => category.name === activeCategory,
    ) || currentMenu?.categories[0];

  /* =========================
     OUVERTURE / FERMETURE
  ========================= */

  const openMenu = (menuName) => {
    const menu = menuData[menuName];

    if (!menu) return;

    setActiveMenu(menuName);
    setActiveCategory(menu.categories[0]?.name || null);
  };

  const closeMenu = () => {
    setActiveMenu(null);
    setActiveCategory(null);
  };

  const toggleMenu = (menuName) => {
    if (activeMenu === menuName) {
      closeMenu();
    } else {
      openMenu(menuName);
    }
  };

  /* =========================
     CLIC EXTÉRIEUR / ESCAPE
  ========================= */

  useEffect(() => {
    if (!activeMenu) return;

    const handleOutsideClick = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        closeMenu();
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);

      document.removeEventListener("keydown", handleEscape);
    };
  }, [activeMenu]);

  /* =========================
     FERMETURE APRÈS NAVIGATION
  ========================= */

  useEffect(() => {
    closeMenu();
  }, [location.pathname, location.search]);

  /* =========================
     LIENS DES CATÉGORIES
  ========================= */

  const getSubcategoryPath = (section, subcategory) => {
    if (subcategory.path) {
      return subcategory.path;
    }

    const params = new URLSearchParams();

    params.set("categorie", subcategory.categorie);
    params.set("section", section.toLowerCase());

    return `${menuData[section].path}?${params.toString()}`;
  };

  /* =========================
     RENDU
  ========================= */

  return (
    <MegaRoot ref={rootRef}>
      <MegaNav aria-label="Navigation principale">
        {navLinks.map((item) => {
          const hasMegaMenu = Boolean(menuData[item.label]);

          if (!hasMegaMenu) {
            return (
              <MegaDirectLink
                key={item.path}
                as={Link}
                to={item.path}
                $isdark={isdark}
                onClick={closeMenu}
              >
                {item.label}
              </MegaDirectLink>
            );
          }

          return (
            <MegaTrigger
              key={item.path}
              type="button"
              $isdark={isdark}
              $active={activeMenu === item.label}
              aria-expanded={activeMenu === item.label}
              aria-haspopup="true"
              onMouseEnter={() => openMenu(item.label)}
              onClick={() => toggleMenu(item.label)}
            >
              {item.label}
              <span className="mega-arrow">&gt;</span>
            </MegaTrigger>
          );
        })}
      </MegaNav>

      {currentMenu && selectedCategory && (
        <MegaPanel
          $isdark={isdark}
          role="region"
          aria-label={`Menu ${activeMenu}`}
        >
          <MegaContent>
            {/* CATÉGORIES */}

            <div>
              <MegaHeading>Explorer {activeMenu}</MegaHeading>

              <MegaCategories>
                {currentMenu.categories.map((category) => (
                  <MegaCategory
                    key={category.name}
                    type="button"
                    $active={activeCategory === category.name}
                    $isdark={isdark}
                    onMouseEnter={() => setActiveCategory(category.name)}
                    onClick={() => setActiveCategory(category.name)}
                    aria-pressed={activeCategory === category.name}
                  >
                    {category.name}
                    <span className="mega-arrow">&gt;</span>
                  </MegaCategory>
                ))}
              </MegaCategories>
            </div>

            {/* SOUS-CATÉGORIES */}

            <MegaSubcategories>
              <MegaHeading>{selectedCategory.name}</MegaHeading>

              <MegaSubcategoryGrid>
                {selectedCategory.subcategories.map((subcategory) => (
                  <MegaSubcategoryLink
                    key={subcategory.label}
                    as={Link}
                    to={getSubcategoryPath(activeMenu, subcategory)}
                    $isdark={isdark}
                    onClick={closeMenu}
                  >
                    {subcategory.label}
                  </MegaSubcategoryLink>
                ))}
              </MegaSubcategoryGrid>
            </MegaSubcategories>

            {/* VISUEL ÉDITORIAL */}

            <MegaEditorial>
              <img
                src={selectedCategory.image}
                alt={selectedCategory.editorial}
                loading="lazy"
              />

              <MegaEditorialOverlay>
                <EditorialEyebrow>COLLECTION NUMA</EditorialEyebrow>

                <EditorialTitle>{selectedCategory.editorial}</EditorialTitle>

                <EditorialLink
                  as={Link}
                  to={currentMenu.path}
                  onClick={closeMenu}
                >
                  Découvrir <span>&gt;</span>
                </EditorialLink>
              </MegaEditorialOverlay>
            </MegaEditorial>
          </MegaContent>

          {/* PIED DU MÉGA-MENU */}

          <MegaBottom $isdark={isdark}>
            <Link to={currentMenu.path} onClick={closeMenu}>
              Découvrir tout {activeMenu} <span>&gt;</span>
            </Link>

            <span>NUMA — L'élégance dans chaque détail</span>
          </MegaBottom>
        </MegaPanel>
      )}
    </MegaRoot>
  );
}

export default MegaMenu;
