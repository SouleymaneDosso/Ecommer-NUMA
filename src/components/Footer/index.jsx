
import { useState, useEffect, useContext } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import styled, { keyframes } from "styled-components";
import {
  FiSend,
  FiFacebook,
  FiInstagram,
  FiChevronDown,
} from "react-icons/fi";
import { FaTiktok } from "react-icons/fa6";
import { useTranslation } from "react-i18next";
import { ThemeContext} from "../../Utils/Context";
const API = import.meta.env.VITE_API_URL;

/* =========================================================
   ANIMATIONS
========================================================= */

const fadeIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const overlayFade = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const panelFade = keyframes`
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
`;

const spin = keyframes`
  to { transform: rotate(360deg); }
`;

/* =========================================================
   FOOTER PRINCIPAL
========================================================= */

const FooterWrapper = styled.footer`
  width: 100%;
   background: ${({ $isdark }) => ($isdark ? "#fff" : "#191919")}; 
  color: ${({ $isdark }) => ($isdark ? "#202020" : "#fff")};
  border-top:  1px solid ${({ $isdark }) => ($isdark ? "#e5e5e5" : "#202020")};
`;

const FooterIntro = styled.div`
  width: 100%;
  padding: 34px 4vw 26px;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 20px;

  @media (max-width: 600px) {
    padding: 25px 18px 20px;
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
`;

const IntroLabel = styled.span`
  display: block;
  margin-bottom: 9px;
  color: ${({ $isdark }) => ($isdark ? "#777" : "#ccc")};
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 2.5px;
  text-transform: uppercase;
`;

const IntroTitle = styled.h2`
  margin: 0;
  font-family: Georgia, serif;
  font-size: clamp(25px, 4vw, 48px);
  font-weight: 400;
  letter-spacing: -1.8px;
  line-height: 1.05;
`;

const IntroText = styled.p`
  max-width: 260px;
  margin: 0;
  color: ${({ $isdark }) => ($isdark ? "#777" : "#ccc")};
  font-size: 11px;
  line-height: 1.7;

  @media (max-width: 600px) {
    max-width: 320px;
  }
`;

/* =========================================================
   NEWSLETTER
========================================================= */

const NewsletterSection = styled.section`
  width: 100%;
  padding: 27px 4vw 30px;
  display: grid;
  grid-template-columns: 1fr minmax(280px, 0.85fr);
  align-items: center;
  gap: 35px;
  border-top: 1px solid ${({ $isdark }) => ($isdark ? "#e5e5e5" : "#202020")};
  border-bottom: 1px solid ${({ $isdark }) => ($isdark ? "#e5e5e5" : "#202020")};

  @media (max-width: 700px) {
    grid-template-columns: 1fr;
    gap: 20px;
    padding: 25px 18px;
  }
`;

const NewsletterContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 7px;
`;

const Eyebrow = styled.span`
  color: ${({ $isdark }) => ($isdark ? "#777" : "#ccc")};
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 2.5px;
  text-transform: uppercase;
`;

const NewsletterTitle = styled.h3`
  margin: 0;
  font-family: Georgia, serif;
  font-size: clamp(24px, 3vw, 36px);
  font-weight: 400;
  letter-spacing: -1px;
  line-height: 1.1;
`;

const NewsletterSubtitle = styled.p`
  max-width: 420px;
  margin: 3px 0 0;
  color: ${({ $isdark }) => ($isdark ? "#777" : "#ccc")};
  font-size: 11px;
  line-height: 1.7;
`;

const NewsletterForm = styled.form`
  display: flex;
  width: 100%;
  align-items: center;
  border-bottom: 1px solid ${({ $isdark }) => ($isdark ? "#202020" : "#000")};

  &:focus-within {
    border-bottom-width: 2px;
  }

  @media (max-width: 500px) {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
    border-bottom: none;
  }
`;

const EmailInput = styled.input`
  flex: 1;
  min-width: 0;
  padding: 13px 4px;
  border: none;
  outline: none;
  background: transparent;
  color: ${({ $isdark }) => ($isdark ? "#202020" : "#000")};
  font-size: 16px;

  &::placeholder {
    color: ${({ $isdark }) => ($isdark ? "#777" : "#ccc")};
  }

  @media (max-width: 500px) {
    border-bottom: 1px solid ${({ $isdark }) => ($isdark ? "#202020" : "#000")};
  }
`;

const SubmitButton = styled.button`
  min-height: 40px;
  padding: 0 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  border: 1px solid ${({ $isdark }) => ($isdark ? "#202020" : "#000")};
  background: ${({ $isdark }) => ($isdark ? "#202020" : "#000")}; 
  color: ${({ $isdark }) => ($isdark ? "#fff" : "#fff")};
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
  cursor: pointer;
  transition: background 0.25s ease, color 0.25s ease;

  &:hover:not(:disabled) {
    background: ${({ $isdark }) => ($isdark ? "#fff" : "#ccc")};
    color: ${({ $isdark }) => ($isdark ? "#000" : "#000")};
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  @media (max-width: 500px) {
    width: 100%;
  }
`;

const Spinner = styled.div`
  width: 16px;
  height: 16px;
  border: 2px solid ${({ $isdark }) => ($isdark ? "#777" : "#ccc")};
  border-top-color: ${({ $isdark }) => ($isdark ? "#fff" : "#000")};
  border-radius: 50%;
  animation: ${spin} 0.7s linear infinite;
`;

const ConfirmationText = styled.p`
  margin: 9px 0 0;
  color: #299b62;
  font-size: 11px;
`;

/* =========================================================
   CONTENU DU FOOTER
========================================================= */

const FooterMain = styled.div`
  width: 100%;
  padding: 35px 4vw 38px;
  display: grid;
  grid-template-columns: 1.5fr 1fr 1fr;
  gap: 45px;

  @media (max-width: 800px) {
    grid-template-columns: 1fr 1fr;
    gap: 30px;
  }

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
    gap: 0;
    padding: 25px 18px 28px;
  }
`;

const BrandColumn = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 13px;

  @media (max-width: 600px) {
    padding-bottom: 25px;
  }
`;

const Brand = styled.div`
  font-size: clamp(65px, 10vw, 115px);
  font-weight: 900;
  line-height: 0.75;
  letter-spacing: -0.12em;
`;

const BrandCaption = styled.span`
  margin-top: 5px;
  color: ${({ $isdark }) => ($isdark ? "#777" : "#ccc")};
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 2px;
  text-transform: uppercase;
`;

const BrandText = styled.p`
  max-width: 290px;
  margin: 4px 0 0;
  color: ${({ $isdark }) => ($isdark ? "#777" : "#ccc")};
  font-size: 11px;
  line-height: 1.8;
`;

const SocialRow = styled.div`
  display: flex;
  gap: 8px;
  margin-top: 5px;
`;

const IconWrapper = styled.a`
  width: 34px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid ${({ $isdark }) => ($isdark ? "#202020" : "#ddd")};
  color: ${({ $isdark }) => ($isdark ? "#000" : "#000")};
  font-size: 14px;
  transition: all 0.25s ease;

  &:hover {
    background: #000;
    color: #fff;
    border-color: #000;
  }
`;

const Section = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  animation: ${fadeIn} 0.5s ease both;

  @media (max-width: 600px) {
    border-top: 1px solid #e5e5e5;
    gap: 0;
  }
`;

const TitleButton = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0;
  border: none;
  background: transparent;
  color: #000;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 2px;
  text-transform: uppercase;
  text-align: left;
  cursor: pointer;

  svg {
    display: none;
    transition: transform 0.3s ease;
  }

  @media (max-width: 600px) {
    padding: 17px 0;

    svg {
      display: block;
    }
  }
`;

const LinksContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;

  @media (max-width: 600px) {
    max-height: ${({ $open }) => ($open ? "300px" : "0")};
    overflow: hidden;
    padding-bottom: ${({ $open }) => ($open ? "17px" : "0")};
    transition: max-height 0.35s ease, padding 0.35s ease;
  }
`;

const FooterLink = styled(Link)`
  width: fit-content;
  color: #777;
  font-size: 12px;
  text-decoration: none;
  transition: color 0.2s ease, transform 0.2s ease;

  &:hover {
    color: #000;
    transform: translateX(3px);
  }
`;

/* =========================================================
   BANDE INFÉRIEURE
========================================================= */

const FooterBottom = styled.div`
  width: 100%;
  min-height: 52px;
  padding: 13px 4vw;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  background: #000;
  color: #fff;

  @media (max-width: 600px) {
    padding: 16px 18px;
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
`;

const BottomBrand = styled.span`
  font-size: 15px;
  font-weight: 900;
  letter-spacing: -1px;
`;

const BottomText = styled.span`
  color: #aaa;
  font-size: 9px;
  letter-spacing: 1px;
`;

const CookiePreferences = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 9px;
  color: #aaa;
  font-size: 10px;

  button {
    padding: 0;
    border: none;
    background: none;
    color: #fff;
    font-size: 10px;
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }
`;

/* =========================================================
   COOKIE MODAL — CENTRAGE PAR OVERLAY + PORTAL
========================================================= */

const CookieOverlay = styled.div`
  position: fixed;
  z-index: 20000;
  inset: 0;
  width: 100%;
  height: 100%;
  height: 100dvh;
  padding: 20px;
  box-sizing: border-box;

  display: flex;
  align-items: center;
  justify-content: center;

  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;

  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(4px);

  animation: ${overlayFade} 0.25s ease both;
`;

const CookieBanner = styled.div`
  position: relative;
  flex: 0 1 420px;
  width: 100%;
  max-width: 420px;
  max-height: calc(100dvh - 40px);
  overflow-y: auto;
  box-sizing: border-box;

  padding: 26px;

  display: flex;
  flex-direction: column;
  gap: 17px;

  background: #fff;
  color: #000;
  border: 1px solid #000;
  box-shadow: 0 20px 70px rgba(0, 0, 0, 0.2);

  animation: ${panelFade} 0.3s ease both;

  @media (max-width: 480px) {
    flex-basis: 100%;
    padding: 22px 19px;
  }
`;

const CookieEyebrow = styled.span`
  color: #777;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 2.5px;
  text-transform: uppercase;
`;

const CookieTitle = styled.h3`
  margin: 0;
  font-family: Georgia, serif;
  font-size: 26px;
  font-weight: 400;
  letter-spacing: -0.7px;
  line-height: 1.15;
`;

const CookieText = styled.p`
  margin: 0;
  font-size: 12px;
  line-height: 1.8;
  color: #666;
`;

const CookieButtons = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 9px;
  width: 100%;
`;

const CookieButton = styled.button`
  min-width: 0;
  min-height: 44px;
  padding: 11px 8px;
  border: 1px solid #000;
  background: ${({ $primary }) => ($primary ? "#000" : "#fff")};
  color: ${({ $primary }) => ($primary ? "#fff" : "#000")};
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease;

  &:hover {
    background: ${({ $primary }) => ($primary ? "#333" : "#eee")};
  }
`;

/* =========================================================
   NEWSLETTER MODAL
========================================================= */

const ModalOverlay = styled.div`
  position: fixed;
  z-index: 30000;
  inset: 0;
  width: 100%;
  height: 100%;
  height: 100dvh;
  padding: 20px;
  box-sizing: border-box;

  display: flex;
  align-items: center;
  justify-content: center;

  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;

  background: rgba(0, 0, 0, 0.65);
  backdrop-filter: blur(5px);

  animation: ${overlayFade} 0.25s ease both;
`;

const ModalBox = styled.div`
  position: relative;
  width: 100%;
  max-width: 460px;
  max-height: calc(100dvh - 40px);
  overflow-y: auto;
  box-sizing: border-box;
  padding: 30px;

  display: flex;
  flex-direction: column;
  gap: 15px;

  background: #fff;
  color: #000;
  animation: ${panelFade} 0.3s ease both;

  @media (max-width: 500px) {
    padding: 24px 20px;
  }
`;

const ModalTitle = styled.h3`
  margin: 0;
  font-family: Georgia, serif;
  font-size: 32px;
  font-weight: 400;
  letter-spacing: -1px;
`;

const ModalText = styled.p`
  margin: 0;
  color: #777;
  font-size: 13px;
  line-height: 1.7;
`;

const CloseBtn = styled.button`
  min-height: 44px;
  padding: 13px;
  border: 1px solid #000;
  background: #fff;
  color: #000;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  cursor: pointer;
  transition: all 0.25s ease;

  &:hover {
    background: #000;
    color: #fff;
  }
`;

/* =========================================================
   FOOTER COMPONENT
========================================================= */

export default function Footer() {
  const { t } = useTranslation();
const themeContext = useContext(ThemeContext);
const theme = themeContext?.theme;
 const $isdark = theme === "dark";
  const [openIndex, setOpenIndex] = useState(null);

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [newsletterVisible, setNewsletterVisible] = useState(false);
  const [cookieVisible, setCookieVisible] = useState(false);
  const [consent, setConsent] = useState(null);
  const [messagevue, setMessagevue] = useState(false);

  /* =======================================================
     COOKIES / NEWSLETTER INITIALIZATION
  ======================================================= */

  useEffect(() => {
    const storedConsent = localStorage.getItem("marketingConsent");

    setConsent(storedConsent);

    if (!storedConsent) {
      setCookieVisible(true);
    } else if (storedConsent === "true") {
      const newsletterSeen = localStorage.getItem("seenNewsletterModal");
      const subscribed = localStorage.getItem("newsletterSubscribed");

      if (!newsletterSeen && !subscribed) {
        const timer = setTimeout(() => {
          setNewsletterVisible(true);
        }, 1500);

        return () => clearTimeout(timer);
      }
    }
  }, []);

  /* =======================================================
     SUCCESS MESSAGE
  ======================================================= */

  useEffect(() => {
    if (!success) return;

    setMessagevue(true);

    const timer = setTimeout(() => {
      setMessagevue(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, [success]);


  /* =======================================================
   BLOQUER LE SCROLL LORSQU'UNE MODAL EST OUVERTE
======================================================= */

useEffect(() => {
  const modalIsOpen = cookieVisible || newsletterVisible;

  if (!modalIsOpen) return;

  const scrollY = window.scrollY;

  const body = document.body;

  const previousStyles = {
    position: body.style.position,
    top: body.style.top,
    left: body.style.left,
    right: body.style.right,
    width: body.style.width,
    overflow: body.style.overflow,
  };

  body.style.position = "fixed";
  body.style.top = `-${scrollY}px`;
  body.style.left = "0";
  body.style.right = "0";
  body.style.width = "100%";
  body.style.overflow = "hidden";

  return () => {
    Object.assign(body.style, previousStyles);

    requestAnimationFrame(() => {
      window.scrollTo({
        top: scrollY,
        left: 0,
        behavior: "instant",
      });
    });
  };
}, [cookieVisible, newsletterVisible]);
  /* =======================================================
     NEWSLETTER SUBMIT
  ======================================================= */

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim()) return;

    if (consent !== "true") {
      alert("Veuillez accepter les cookies marketing pour vous inscrire à notre newsletter.");
      return;
    }

    setLoading(true);
    setSuccess(false);

    try {
      const res = await fetch(`${API}/api/newsletter`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          marketingConsent: consent === "true",
        }),
        credentials: "include",
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("newsletterSubscribed", "true");

        setSuccess(true);
        setEmail("");

        setTimeout(() => {
          setNewsletterVisible(false);
        }, 1200);
      } else {
        alert(data.message || "Une erreur est survenue.");
      }
    } catch (err) {
      console.error(err);
      alert("Impossible de contacter le serveur.");
    } finally {
      setLoading(false);
    }
  };

  const handleCloseNewsletter = () => {
    localStorage.setItem("seenNewsletterModal", "true");

    setSuccess(false);
    setEmail("");
    setNewsletterVisible(false);
  };

  /* =======================================================
     COOKIE CONSENT
  ======================================================= */

  const handleCookieConsent = (accepted) => {
    const value = accepted ? "true" : "false";

    localStorage.setItem("marketingConsent", value);

    setConsent(value);
    setCookieVisible(false);

    if (accepted) {
      const newsletterSeen = localStorage.getItem("seenNewsletterModal");
      const subscribed = localStorage.getItem("newsletterSubscribed");

      if (!newsletterSeen && !subscribed) {
        setTimeout(() => {
          setNewsletterVisible(true);
        }, 500);
      }
    }
  };

  /* =======================================================
     FOOTER LINKS
  ======================================================= */

  const sections = [
    {
      title: t("about"),
      links: [
        { text: t("ourStory"), to: "/apropo" },
        { text: t("faqLabel"), to: "/faq" },
        { text: t("contact"), to: "/contact" },
      ],
    },
    {
      title: t("services"),
      links: [
        { text: t("returnPolicy"), to: "/politiqueretour" },
        { text: t("shipping"), to: "/livraison" },
        { text: t("terms"), to: "/conditionUtilisation" },
      ],
    },
    {
      title: t("social"),
      links: [
        {
          text: "Facebook",
          href: "https://www.facebook.com/share/1B6q48Xg3h/?mibextid=wwXIfr",
          icon: <FiFacebook />,
        },
        {
          text: "Instagram",
          href: "https://www.instagram.com/numa12472?igsh=MXUyeDFrM2kzbDczdQ%3D%3D&utm_source=qr",
          icon: <FiInstagram />,
        },
        {
          text: "TikTok",
          href: "https://www.tiktok.com/@numa2255",
          icon: <FaTiktok />,
        },
      ],
    },
  ];

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <>
      <FooterWrapper $isdark={$isdark}>
        {/* INTRODUCTION */}

        <FooterIntro>
          <div>
            <IntroTitle>BEYOND ORDINARY.</IntroTitle>
          </div>

          <IntroText>
            Affirmez votre style. Cultivez votre singularité.
            Exprimez votre aura.
          </IntroText>
        </FooterIntro>

        {/* NEWSLETTER */}

        <NewsletterSection>
          <NewsletterContent>
            <Eyebrow>NUMA COMMUNITY</Eyebrow>

            <NewsletterTitle>
              Entrez dans l’univers NUMA.
            </NewsletterTitle>

            <NewsletterSubtitle>
              Découvrez nos nouvelles collections, nos inspirations
              et nos actualités en avant-première. Recevez l’essentiel
              de NUMA directement dans votre boîte mail.
            </NewsletterSubtitle>
          </NewsletterContent>

          <div>
            <NewsletterForm onSubmit={handleNewsletterSubmit}>
              <EmailInput
                type="email"
                placeholder="Votre adresse e-mail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-label="Adresse e-mail"
                required
              />

              <SubmitButton type="submit" disabled={loading}>
                {loading ? (
                  <Spinner />
                ) : (
                  <>
                    S’inscrire <FiSend />
                  </>
                )}
              </SubmitButton>
            </NewsletterForm>

            {messagevue && (
              <ConfirmationText>
                ✓ Votre inscription a bien été prise en compte.
              </ConfirmationText>
            )}
          </div>
        </NewsletterSection>

        {/* FOOTER PRINCIPAL */}

        <FooterMain>
          <BrandColumn>
            <Brand>NUMA</Brand>
            <BrandCaption>BEYOND ORDINARY</BrandCaption>

            <BrandText>
              Vision. Rigueur. Exigence.
              <br />
              NUMA célèbre une mode de caractère et aspire à faire rayonner
              une vision singulière du style, au-delà des tendances.
            </BrandText>

            <SocialRow>
              {sections[2].links.map((link) => (
                <IconWrapper
                  key={link.text}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.text}
                  title={link.text}
                >
                  {link.icon}
                </IconWrapper>
              ))}
            </SocialRow>
          </BrandColumn>

          {sections.slice(0, 2).map((section, index) => (
            <Section key={section.title}>
              <TitleButton
                type="button"
                onClick={() =>
                  setOpenIndex(openIndex === index ? null : index)
                }
                aria-expanded={openIndex === index}
              >
                {section.title}

                <FiChevronDown
                  style={{
                    transform:
                      openIndex === index
                        ? "rotate(180deg)"
                        : "rotate(0deg)",
                  }}
                />
              </TitleButton>

              <LinksContainer $open={openIndex === index}>
                {section.links.map((link) => (
                  <FooterLink key={link.to} to={link.to}>
                    {link.text}
                  </FooterLink>
                ))}
              </LinksContainer>
            </Section>
          ))}
        </FooterMain>

        {/* BANDE INFÉRIEURE */}

        <FooterBottom>
          <BottomBrand>NUMA</BottomBrand>

          <BottomText>
            © {new Date().getFullYear()} NUMA — {t("fashion")}
          </BottomText>

          <CookiePreferences>
            <span>Confidentialité & cookies</span>

            <button
              type="button"
              onClick={() => setCookieVisible(true)}
            >
              Modifier les préférences
            </button>
          </CookiePreferences>
        </FooterBottom>
      </FooterWrapper>

      {/* COOKIE MODAL — PORTAL DIRECTEMENT DANS LE BODY */}

      {cookieVisible &&
        createPortal(
          <CookieOverlay
            onClick={() => setCookieVisible(false)}
            role="presentation"
          >
            <CookieBanner
              role="dialog"
              aria-modal="true"
              aria-labelledby="cookie-title"
              onClick={(e) => e.stopPropagation()}
            >
              <CookieEyebrow>NUMA — VOTRE CONFIDENTIALITÉ</CookieEyebrow>

              <CookieTitle id="cookie-title">
                Votre expérience, vos choix.
              </CookieTitle>

              <CookieText>
                Nous utilisons des cookies essentiels au bon fonctionnement
                du site. Avec votre accord, nous pouvons également utiliser
                des cookies marketing afin de vous proposer des actualités
                et des communications adaptées à vos centres d’intérêt.
                Vous pouvez accepter ou refuser ces cookies à tout moment.
              </CookieText>

              <CookieButtons>
                <CookieButton
                  $primary
                  type="button"
                  onClick={() => handleCookieConsent(true)}
                >
                  Accepter
                </CookieButton>

                <CookieButton
                  type="button"
                  onClick={() => handleCookieConsent(false)}
                >
                  Refuser
                </CookieButton>
              </CookieButtons>
            </CookieBanner>
          </CookieOverlay>,
          document.body
        )}

      {/* NEWSLETTER MODAL — PORTAL DIRECTEMENT DANS LE BODY */}

      {newsletterVisible &&
        createPortal(
          <ModalOverlay
            onClick={handleCloseNewsletter}
            role="presentation"
          >
            <ModalBox
              role="dialog"
              aria-modal="true"
              aria-labelledby="newsletter-modal-title"
              onClick={(e) => e.stopPropagation()}
            >
              <Eyebrow>NUMA EXCLUSIVE</Eyebrow>

              <ModalTitle id="newsletter-modal-title">
                L’univers NUMA, en avant-première.
              </ModalTitle>

              <ModalText>
                Soyez parmi les premiers informés de nos nouvelles
                collections, de nos inspirations et de nos offres
                exclusives. L’essentiel de NUMA, directement dans
                votre boîte mail.
              </ModalText>

              <NewsletterForm onSubmit={handleNewsletterSubmit}>
                <EmailInput
                  type="email"
                  placeholder="Votre adresse e-mail"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoFocus
                  required
                />

                <SubmitButton type="submit" disabled={loading}>
                  {loading ? (
                    <Spinner />
                  ) : (
                    <>
                      S’inscrire <FiSend />
                    </>
                  )}
                </SubmitButton>
              </NewsletterForm>

              {messagevue && (
                <ConfirmationText>
                  ✓ Votre inscription a bien été prise en compte.
                </ConfirmationText>
              )}

              <CloseBtn
                type="button"
                onClick={handleCloseNewsletter}
              >
                Fermer
              </CloseBtn>
            </ModalBox>
          </ModalOverlay>,
          document.body
        )}
    </>
  );
}
