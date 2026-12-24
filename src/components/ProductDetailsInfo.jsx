
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import styled, { keyframes } from "styled-components";
import { FiPlus, FiX } from "react-icons/fi";

/* =============================
   ANIMATIONS
============================= */

const reveal = keyframes`
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

/* =============================
   CONTAINER
============================= */

const Container = styled.div`
  width: 100%;
  margin: 0;
  padding: 0;
  background: #fff;
`;

/* =============================
   OPEN BUTTON
============================= */

const ToggleButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: 46px;
  padding: 0 2px;
  border: none;
  border-top: 1px solid #171717;
  border-bottom: 1px solid #171717;
  border-radius: 0;
  background: #fff;
  color: #171717;
  font-family: inherit;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease;

  &:hover {
    background: #171717;
    color: #fff;
    padding-left: 10px;
    padding-right: 10px;
  }

  svg {
    width: 18px;
    height: 18px;
    stroke-width: 1.7;
    flex-shrink: 0;
  }

  &:focus-visible {
    outline: 2px solid #171717;
    outline-offset: 3px;
  }
`;

/* =============================
   MODAL OVERLAY
============================= */

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 99999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  overscroll-behavior: none;
  background: rgba(0, 0, 0, 0.72);
  animation: ${fadeIn} 0.2s ease both;

  @media (max-width: 600px) {
    padding: 0;
    align-items: stretch;
  }
`;

/* =============================
   MODAL
============================= */

const Modal = styled.section`
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 760px;
  max-height: min(85vh, 850px);
  background: #fff;
  color: #171717;
  overflow: hidden;
  animation: ${reveal} 0.3s ease both;

  @media (max-width: 600px) {
    width: 100%;
    max-width: none;
    max-height: 100%;
    height: 100%;
  }
`;

/* =============================
   MODAL HEADER
============================= */

const ModalHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
  padding: 20px 24px;
  border-bottom: 1px solid #171717;

  @media (max-width: 600px) {
    padding: 18px 16px;
  }
`;

const HeaderContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 5px;
`;

const Eyebrow = styled.span`
  color: #777;
  font-size: 0.6rem;
  letter-spacing: 0.17em;
  text-transform: uppercase;
  font-weight: 500;
`;

const ModalTitle = styled.h2`
  margin: 0;
  color: #171717;
  font-family: Georgia, serif;
  font-size: clamp(1.5rem, 3vw, 2rem);
  font-weight: 400;
  letter-spacing: -0.04em;
`;

const CloseButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  border: 1px solid #171717;
  border-radius: 0;
  background: #fff;
  color: #171717;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: #171717;
    color: #fff;
  }

  svg {
    width: 19px;
    height: 19px;
  }
`;

/* =============================
   MODAL CONTENT
============================= */

const ModalBody = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  padding: 24px;

  scrollbar-width: thin;
  scrollbar-color: #999 transparent;

  &::-webkit-scrollbar {
    width: 5px;
  }

  &::-webkit-scrollbar-thumb {
    background: #999;
  }

  @media (max-width: 600px) {
    padding: 18px 16px 30px;
  }
`;

const SectionLabel = styled.div`
  margin-bottom: 8px;
  color: #777;
  font-size: 0.62rem;
  font-weight: 600;
  letter-spacing: 0.15em;
  text-transform: uppercase;
`;

const DetailsHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 15px;
  margin-bottom: 0;
  border-bottom: 1px solid #171717;
`;

const DetailsTitle = styled.h3`
  margin: 0;
  color: #171717;
  font-family: Georgia, serif;
  font-size: 1.35rem;
  font-weight: 400;
  letter-spacing: -0.035em;
`;

const HeaderNumber = styled.span`
  color: #171717;
  font-family: Georgia, serif;
  font-size: 1.5rem;
  font-weight: 400;
`;

/* =============================
   DETAILS LIST
============================= */

const DetailsList = styled.ul`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 36px;
  list-style: none;
  padding: 0;
  margin: 0;

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
    column-gap: 0;
  }
`;

const DetailItem = styled.li`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  min-width: 0;
  padding: 17px 0;
  border-bottom: 1px solid #e7e7e7;

  span:first-child {
    color: #777;
    font-size: 0.7rem;
    font-weight: 500;
    letter-spacing: 0.055em;
    text-transform: uppercase;
    flex-shrink: 0;
  }

  span:last-child {
    color: #171717;
    font-size: 0.85rem;
    font-weight: 600;
    text-align: right;
    overflow-wrap: anywhere;
    min-width: 0;
  }

  @media (max-width: 600px) {
    padding: 15px 0;
    gap: 12px;
  }
`;

/* =============================
   FOOTER
============================= */

const ModalFooter = styled.div`
  flex-shrink: 0;
  padding: 14px 24px;
  border-top: 1px solid #e7e7e7;
  color: #777;
  font-size: 0.68rem;
  letter-spacing: 0.04em;

  @media (max-width: 600px) {
    padding: 13px 16px;
  }
`;

/* =============================
   LABELS
============================= */

const labels = {
  matiere: "Matière",
  poids: "Poids",
  coupe: "Coupe",
  saison: "Saison",
  entretien: "Entretien",
  paysFabrication: "Pays de fabrication",
};

/* =============================
   COMPONENT
============================= */

export default function ProductDetailsInfo({ details }) {
  const [isOpen, setIsOpen] = useState(false);
  const closeButtonRef = useRef(null);
  const triggerRef = useRef(null);

  const entries =
    details && typeof details === "object"
      ? Object.entries(details).filter(
          ([, value]) =>
            value !== null &&
            value !== undefined &&
            String(value).trim() !== ""
        )
      : [];

 
useEffect(() => {
  if (!isOpen) return;

  // Mémoriser la position actuelle
  const scrollY = window.scrollY;

  const body = document.body;
  const html = document.documentElement;

  // Sauvegarder les styles existants
  const previousStyles = {
    position: body.style.position,
    top: body.style.top,
    left: body.style.left,
    right: body.style.right,
    width: body.style.width,
    overflow: body.style.overflow,
    paddingRight: body.style.paddingRight,
    htmlOverflow: html.style.overflow,
  };

  const scrollbarWidth =
    window.innerWidth - html.clientWidth;

  // Bloquer le scroll de toute la page
  html.style.overflow = "hidden";

  body.style.position = "fixed";
  body.style.top = `-${scrollY}px`;
  body.style.left = "0";
  body.style.right = "0";
  body.style.width = "100%";
  body.style.overflow = "hidden";

  if (scrollbarWidth > 0) {
    body.style.paddingRight = `${scrollbarWidth}px`;
  }

  const previousActiveElement = document.activeElement;

  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      setIsOpen(false);
    }
  };

  document.addEventListener("keydown", handleKeyDown);

  const focusFrame = requestAnimationFrame(() => {
    closeButtonRef.current?.focus();
  });

  return () => {
    // Restaurer les styles précédents
    body.style.position = previousStyles.position;
    body.style.top = previousStyles.top;
    body.style.left = previousStyles.left;
    body.style.right = previousStyles.right;
    body.style.width = previousStyles.width;
    body.style.overflow = previousStyles.overflow;
    body.style.paddingRight = previousStyles.paddingRight;

    html.style.overflow = previousStyles.htmlOverflow;

    // Restaurer la position exacte de la page
    window.scrollTo(0, scrollY);

    document.removeEventListener("keydown", handleKeyDown);
    cancelAnimationFrame(focusFrame);

    // Restaurer le focus
    if (triggerRef.current) {
      triggerRef.current.focus();
    } else if (previousActiveElement?.focus) {
      previousActiveElement.focus();
    }
  };
}, [isOpen]);


  if (entries.length === 0) return null;

  const closeModal = () => setIsOpen(false);

  return (
    <Container>
      <ToggleButton
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen(true)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
      >
        <span>Détails du produit</span>
        <FiPlus />
      </ToggleButton>

      {isOpen &&
        createPortal(
          <Overlay
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                closeModal();
              }
            }}
          >
            <Modal
              role="dialog"
              aria-modal="true"
              aria-labelledby="product-details-title"
              onMouseDown={(event) => event.stopPropagation()}
            >
              <ModalHeader>
                <HeaderContent>
                  <Eyebrow>NUMA — Informations</Eyebrow>
                  <ModalTitle id="product-details-title">
                    Détails du produit
                  </ModalTitle>
                </HeaderContent>

                <CloseButton
                  ref={closeButtonRef}
                  type="button"
                  onClick={closeModal}
                  aria-label="Fermer les détails"
                >
                  <FiX />
                </CloseButton>
              </ModalHeader>

              <ModalBody>
                <DetailsHeader>
                  <div>
                    <SectionLabel>Informations du produit</SectionLabel>
                    <DetailsTitle>Caractéristiques</DetailsTitle>
                  </div>

                  <HeaderNumber>
                    {String(entries.length).padStart(2, "0")}
                  </HeaderNumber>
                </DetailsHeader>

                <DetailsList>
                  {entries.map(([key, value]) => (
                    <DetailItem key={key}>
                      <span>{labels[key] || key}</span>
                      <span>{String(value)}</span>
                    </DetailItem>
                  ))}
                </DetailsList>
              </ModalBody>

              <ModalFooter>
                Les caractéristiques de cet article
              </ModalFooter>
            </Modal>
          </Overlay>,
          document.body
        )}
    </Container>
  );
}
