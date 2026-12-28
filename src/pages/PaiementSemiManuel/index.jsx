import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import styled, { keyframes } from "styled-components";
import { FaCheckCircle, FaRegCircle } from "react-icons/fa";

import { PanierContext, ThemeContext } from "../../Utils/Context";

import {
  FiArrowLeft,
  FiArrowRight,
  FiCheck,
  FiCopy,
  FiCreditCard,
  FiLock,
  FiShield,
  FiSmartphone,
  FiCheckCircle,
  FiClock,
  FiAlertCircle,
} from "react-icons/fi";

/* ==========================
   ANIMATIONS
========================== */

const spin = keyframes`
  to {
    transform: rotate(360deg);
  }
`;

const fadeUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const pulse = keyframes`
  0%, 100% {
    box-shadow: 0 0 0 0 rgba(128,128,128,0.15);
  }
  50% {
    box-shadow: 0 0 0 9px rgba(128,128,128,0);
  }
`;

/* ==========================
   PAGE
========================== */

const Page = styled.main`
  min-height: 100vh;
  padding: 30px 22px 75px;
  background: ${({ $isdark }) => ($isdark ? "#000000" : "#FFFFFF")};
  color: ${({ $isdark }) => ($isdark ? "#FFFFFF" : "#000000")};
  font-family: "Inter", system-ui, sans-serif;
  transition:
    background 0.3s ease,
    color 0.3s ease;

  @media (max-width: 768px) {
    padding: 20px 14px 45px;
  }
`;

const Container = styled.div`
  max-width: 1000px;
  margin: auto;
  animation: ${fadeUp} 0.7s ease both;
`;

/* ==========================
   LOADING
========================== */

const LoaderWrapper = styled.div`
  min-height: 75vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
  color: ${({ $isdark }) => ($isdark ? "#FFFFFF" : "#000000")};

  p {
    font-size: 10px;
    letter-spacing: 3px;
    text-transform: uppercase;
  }
`;

const Loader = styled.div`
  width: 42px;
  height: 42px;
  border: 2px solid ${({ $isdark }) => ($isdark ? "#333333" : "#DDDDDD")};
  border-top-color: ${({ $isdark }) => ($isdark ? "#FFFFFF" : "#000000")};
  border-radius: 50%;
  animation: ${spin} 0.8s linear infinite;
`;

/* ==========================
   INTRO
========================== */

const BackButton = styled.button`
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 30px;
  padding: 0;
  border: none;
  background: transparent;
  color: ${({ $isdark }) => ($isdark ? "#AAAAAA" : "#777777")};
  font-size: 10px;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  cursor: pointer;
  transition: color 0.2s ease;

  &:hover {
    color: ${({ $isdark }) => ($isdark ? "#FFFFFF" : "#000000")};
  }
`;

const Intro = styled.div`
  text-align: center;
  margin-bottom: 40px;
`;

const Eyebrow = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: ${({ $isdark }) => ($isdark ? "#AAAAAA" : "#666666")};
  font-size: 10px;
  letter-spacing: 4px;
  text-transform: uppercase;
  margin-bottom: 15px;

  &::before,
  &::after {
    content: "";
    width: 32px;
    height: 1px;
    background: currentColor;
  }
`;

const Title = styled.h1`
  margin: 0;
  font-family: "Times New Roman", serif;
  font-size: clamp(35px, 5vw, 55px);
  font-weight: 400;

  span {
    color: ${({ $isdark }) => ($isdark ? "#AAAAAA" : "#666666")};
    font-style: italic;
  }
`;

const Subtitle = styled.p`
  max-width: 550px;
  margin: 14px auto 0;
  color: ${({ $isdark }) => ($isdark ? "#AAAAAA" : "#777777")};
  font-size: 12px;
  line-height: 1.8;
`;

/* ==========================
   STATUS
========================== */

const StatusBanner = styled.div`
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 18px 20px;
  margin-bottom: 25px;
  border: 1px solid ${({ $isdark }) => ($isdark ? "#383838" : "#DDDDDD")};
  background: ${({ $isdark }) => ($isdark ? "#151515" : "#F5F5F5")};

  svg {
    flex-shrink: 0;
    color: ${({ $isdark }) => ($isdark ? "#FFFFFF" : "#000000")};
    font-size: 23px;
  }

  strong {
    display: block;
    margin-bottom: 5px;
    font-size: 12px;
    letter-spacing: 0.5px;
  }

  p {
    margin: 0;
    color: ${({ $isdark }) => ($isdark ? "#AAAAAA" : "#666666")};
    font-size: 10px;
    line-height: 1.6;
  }
`;

/* ==========================
   GENERAL LAYOUT
========================== */

const Grid = styled.div`
  display: grid;
  grid-template-columns: 1fr 0.85fr;
  gap: 23px;
  align-items: start;

  @media (max-width: 850px) {
    grid-template-columns: 1fr;
  }
`;

const MainColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 22px;
`;

const Box = styled.section`
  padding: 28px;
  background: ${({ $isdark }) => ($isdark ? "#111111" : "#FFFFFF")};
  border: 1px solid ${({ $isdark }) => ($isdark ? "#333333" : "#DDDDDD")};
  box-shadow: ${({ $isdark }) =>
    $isdark ? "none" : "0 12px 40px rgba(0,0,0,0.035)"};

  @media (max-width: 550px) {
    padding: 21px 16px;
  }
`;

const BoxHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 13px;
  padding-bottom: 20px;
  margin-bottom: 22px;
  border-bottom: 1px solid ${({ $isdark }) => ($isdark ? "#333333" : "#EEEEEE")};
`;

const BoxIcon = styled.div`
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  color: ${({ $isdark }) => ($isdark ? "#FFFFFF" : "#000000")};
  background: ${({ $isdark }) => ($isdark ? "#222222" : "#F0F0F0")};
  font-size: 18px;
`;

const BoxHeading = styled.div`
  h2 {
    margin: 0 0 5px;
    font-family: "Times New Roman", serif;
    font-size: 23px;
    font-weight: 400;
  }

  p {
    margin: 0;
    font-size: 10px;
    color: ${({ $isdark }) => ($isdark ? "#AAAAAA" : "#777777")};
  }
`;

/* ==========================
   PAYMENT NUMBERS
========================== */

const PaymentCards = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 13px;

  @media (max-width: 550px) {
    grid-template-columns: 1fr;
  }
`;

const PaymentCard = styled.div`
  padding: 20px 16px;
  border: 1px solid ${({ $isdark }) => ($isdark ? "#383838" : "#DDDDDD")};
  background: ${({ $isdark }) => ($isdark ? "#1A1A1A" : "#F5F5F5")};
  transition:
    border 0.3s ease,
    transform 0.3s ease;

  &:hover {
    border-color: ${({ $isdark }) => ($isdark ? "#AAAAAA" : "#666666")};
    transform: translateY(-3px);
  }
`;

const ProviderTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
`;

const PaymentLogo = styled.img`
  width: 48px;
  height: 48px;
  object-fit: contain;
  border-radius: 50%;
`;

const ProviderLabel = styled.span`
  color: ${({ $isdark }) => ($isdark ? "#AAAAAA" : "#666666")};
  font-size: 9px;
  letter-spacing: 1.5px;
  text-transform: uppercase;
`;

const PaymentNumber = styled.div`
  font-family: "Times New Roman", serif;
  font-size: clamp(20px, 3vw, 25px);
  letter-spacing: 1px;
  margin-bottom: 7px;
`;

const ProviderDescription = styled.p`
  margin: 0;
  color: ${({ $isdark }) => ($isdark ? "#AAAAAA" : "#777777")};
  font-size: 10px;
`;

const CopyButton = styled.button`
  display: flex;
  align-items: center;
  gap: 7px;
  margin-top: 17px;
  padding: 9px 12px;
  border: 1px solid ${({ $isdark }) => ($isdark ? "#444444" : "#CCCCCC")};
  background: transparent;
  color: ${({ $isdark }) => ($isdark ? "#FFFFFF" : "#000000")};
  font-size: 9px;
  letter-spacing: 1px;
  text-transform: uppercase;
  cursor: pointer;
  transition: 0.2s ease;

  &:hover {
    border-color: ${({ $isdark }) => ($isdark ? "#FFFFFF" : "#000000")};
    background: ${({ $isdark }) => ($isdark ? "#222222" : "#F0F0F0")};
  }
`;

/* ==========================
   SUMMARY
========================== */

const ProductLine = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 15px;
  padding: 13px 0;
  border-bottom: 1px solid ${({ $isdark }) => ($isdark ? "#333333" : "#EEEEEE")};

  &:last-child {
    border-bottom: none;
  }

  .name {
    font-size: 12px;
    font-weight: 600;
    margin-bottom: 5px;
  }

  .detail {
    font-size: 10px;
    color: ${({ $isdark }) => ($isdark ? "#AAAAAA" : "#777777")};
  }

  .price {
    white-space: nowrap;
    font-size: 12px;
    font-weight: 600;
  }
`;

const TotalLine = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding-top: 20px;
  margin-top: 10px;
  border-top: 1px solid ${({ $isdark }) => ($isdark ? "#444444" : "#CCCCCC")};

  span {
    font-size: 11px;
    letter-spacing: 1px;
    text-transform: uppercase;
  }

  strong {
    color: ${({ $isdark }) => ($isdark ? "#FFFFFF" : "#000000")};
    font-family: "Times New Roman", serif;
    font-size: 25px;
    font-weight: 400;
  }
`;

/* ==========================
   FORM
========================== */

const FieldLabel = styled.label`
  display: block;
  margin-bottom: 9px;
  color: ${({ $isdark }) => ($isdark ? "#CCCCCC" : "#666666")};
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 1.4px;
  text-transform: uppercase;
`;

const Input = styled.input`
  width: 100%;
  box-sizing: border-box;
  padding: 15px 16px;
  margin-bottom: 19px;
  border: 1px solid ${({ $isdark }) => ($isdark ? "#383838" : "#DDDDDD")};
  border-radius: 0;
  outline: none;
  background: ${({ $isdark }) => ($isdark ? "#1A1A1A" : "#F5F5F5")};
  color: ${({ $isdark }) => ($isdark ? "#FFFFFF" : "#000000")};
  font-size: 16px;
  transition: border 0.25s ease;

  &:focus {
    border-color: ${({ $isdark }) => ($isdark ? "#FFFFFF" : "#000000")};
  }

  &::placeholder {
    color: ${({ $isdark }) => ($isdark ? "#888888" : "#999999")};
  }
`;

const Select = styled.select`
  width: 100%;
  box-sizing: border-box;
  padding: 15px 16px;
  margin-bottom: 19px;
  border: 1px solid ${({ $isdark }) => ($isdark ? "#383838" : "#DDDDDD")};
  border-radius: 0;
  outline: none;
  background: ${({ $isdark }) => ($isdark ? "#1A1A1A" : "#F5F5F5")};
  color: ${({ $isdark }) => ($isdark ? "#FFFFFF" : "#000000")};
  font-size: 16px;
  cursor: pointer;

  &:focus {
    border-color: ${({ $isdark }) => ($isdark ? "#FFFFFF" : "#000000")};
  }

  option {
    background: ${({ $isdark }) => ($isdark ? "#111111" : "#FFFFFF")};
    color: ${({ $isdark }) => ($isdark ? "#FFFFFF" : "#000000")};
  }
`;

/* ==========================
   BUTTON
========================== */

const Button = styled.button`
  width: 100%;
  min-height: 55px;
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  border: 1px solid ${({ $isdark }) => ($isdark ? "#FFFFFF" : "#000000")};
  background: ${({ $isdark }) => ($isdark ? "#FFFFFF" : "#000000")};
  color: ${({ $isdark }) => ($isdark ? "#000000" : "#FFFFFF")};
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.8px;
  text-transform: uppercase;
  cursor: pointer;
  transition: 0.3s ease;

  &:hover:not(:disabled) {
    background: ${({ $isdark }) => ($isdark ? "#000000" : "#FFFFFF")};
    border-color: ${({ $isdark }) => ($isdark ? "#FFFFFF" : "#000000")};
    color: ${({ $isdark }) => ($isdark ? "#FFFFFF" : "#000000")};
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

/* ==========================
   BADGES
========================== */

const Badge = styled.span`
  padding: 6px 10px;
  font-size: 8px;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
  background: ${({ status, $isdark }) =>
    status === "PAID"
      ? $isdark
        ? "#333333"
        : "#E5E5E5"
      : status === "PENDING"
        ? $isdark
          ? "#252525"
          : "#EEEEEE"
        : $isdark
          ? "#1A1A1A"
          : "#F5F5F5"};
  color: ${({ $isdark }) => ($isdark ? "#FFFFFF" : "#000000")};
  border: 1px solid ${({ $isdark }) => ($isdark ? "#444444" : "#DDDDDD")};
`;

/* ==========================
   TIMELINE
========================== */

const TimelineHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 18px;

  h2 {
    margin: 0;
    font-family: "Times New Roman", serif;
    font-size: 23px;
    font-weight: 400;
  }

  span {
    color: ${({ $isdark }) => ($isdark ? "#AAAAAA" : "#666666")};
    font-size: 10px;
    letter-spacing: 1px;
  }
`;

const ProgressBar = styled.div`
  height: 4px;
  width: 100%;
  background: ${({ $isdark }) => ($isdark ? "#333333" : "#DDDDDD")};
  margin-bottom: 30px;
  overflow: hidden;
`;

const Progress = styled.div`
  height: 100%;
  width: ${({ $percent }) => $percent}%;
  background: ${({ $isdark }) => ($isdark ? "#FFFFFF" : "#000000")};
  transition: width 0.5s ease;
`;

const Timeline = styled.div`
  display: flex;
  flex-direction: column;
`;

const TimelineItem = styled.div`
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 15px;
  padding-bottom: 25px;

  &:last-child {
    padding-bottom: 0;
  }

  &:not(:last-child)::after {
    content: "";
    position: absolute;
    top: 34px;
    left: 16px;
    width: 1px;
    height: calc(100% - 34px);
    background: ${({ $isdark }) => ($isdark ? "#444444" : "#DDDDDD")};
  }
`;

const TimelineIcon = styled.div`
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: ${({ $paid, $isdark }) =>
    $paid
      ? $isdark
        ? "#FFFFFF"
        : "#000000"
      : $isdark
        ? "#292929"
        : "#EEEEEE"};
  color: ${({ $paid, $isdark }) =>
    $paid
      ? $isdark
        ? "#000000"
        : "#FFFFFF"
      : $isdark
        ? "#FFFFFF"
        : "#555555"};
  font-size: 14px;
  animation: ${({ $active }) => ($active ? pulse : "none")} 2s infinite;
`;

const StepInfo = styled.div`
  flex: 1;
  min-width: 0;
  padding-top: 2px;

  .title {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    margin-bottom: 8px;
  }

  .title strong {
    font-size: 12px;
    font-weight: 600;
  }

  .amount {
    font-family: "Times New Roman", serif;
    font-size: 19px;
    color: ${({ $isdark }) => ($isdark ? "#FFFFFF" : "#000000")};
  }

  .description {
    font-size: 10px;
    color: ${({ $isdark }) => ($isdark ? "#AAAAAA" : "#777777")};
  }
`;

/* ==========================
   TRUST
========================== */

const Trust = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  margin-top: 22px;
  padding-top: 20px;
  border-top: 1px solid ${({ $isdark }) => ($isdark ? "#333333" : "#EEEEEE")};

  div {
    display: flex;
    align-items: center;
    gap: 7px;
    color: ${({ $isdark }) => ($isdark ? "#AAAAAA" : "#777777")};
    font-size: 9px;
  }

  svg {
    color: ${({ $isdark }) => ($isdark ? "#FFFFFF" : "#000000")};
  }
`;

/* ==========================
   ERROR
========================== */

const ErrorBox = styled.div`
  max-width: 600px;
  margin: 60px auto;
  padding: 50px 25px;
  text-align: center;
  background: ${({ $isdark }) => ($isdark ? "#111111" : "#FFFFFF")};
  border: 1px solid ${({ $isdark }) => ($isdark ? "#333333" : "#DDDDDD")};

  svg {
    color: ${({ $isdark }) => ($isdark ? "#FFFFFF" : "#000000")};
    font-size: 35px;
    margin-bottom: 15px;
  }

  h2 {
    font-family: "Times New Roman", serif;
    font-size: 29px;
    font-weight: 400;
  }

  p {
    font-size: 12px;
    color: ${({ $isdark }) => ($isdark ? "#AAAAAA" : "#777777")};
  }
`;

/* ==========================
   COMPONENT
========================== */

export default function PaiementSemiManuel() {
  const { id } = useParams();
  const navigate = useNavigate();

  const API_URL = import.meta.env.VITE_API_URL;

  const [commande, setCommande] = useState(null);
  const [loading, setLoading] = useState(true);

  const [numeroClient, setNumeroClient] = useState("");
  const [montantEnvoye, setMontantEnvoye] = useState("");
  const [reference, setReference] = useState("");

  const [service, setService] = useState("orange");
  const [step, setStep] = useState(1);

  const [token, setToken] = useState(null);
  const [sending, setSending] = useState(false);

  const [copied, setCopied] = useState("");

  const { toutSupprimer } = useContext(PanierContext);
  const { theme } = useContext(ThemeContext);

  const $isdark = theme === "light";

  /* ==========================
     TOKEN
  ========================== */

  useEffect(() => {
    const saved = localStorage.getItem("token");

    if (!saved) {
      navigate("/login");
      return;
    }

    setToken(saved);
  }, [navigate]);

  /* ==========================
     FETCH COMMANDE
  ========================== */

  useEffect(() => {
    if (!token) return;

    let cancelled = false;

    const fetchCommande = async () => {
      try {
        const res = await fetch(`${API_URL}/api/commandes/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Erreur serveur");
        }

        if (!cancelled) {
          setCommande(data.commande);
        }
      } catch (err) {
        console.error(err);

        if (!cancelled) {
          alert(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchCommande();

    return () => {
      cancelled = true;
    };
  }, [id, token, API_URL]);

  /* ==========================
     CURRENT PAYMENT STEP
  ========================== */

  const paiements = commande?.paiements || [];

  const etapeSelectionnee = paiements.find(
    (p) => Number(p.step) === Number(step),
  );

  useEffect(() => {
    if (!etapeSelectionnee) {
      setMontantEnvoye("");
      return;
    }

    setMontantEnvoye(
      etapeSelectionnee.status === "PAID"
        ? ""
        : String(etapeSelectionnee.amountExpected ?? ""),
    );
  }, [step, etapeSelectionnee?.amountExpected, etapeSelectionnee?.status]);

  /* ==========================
     COPY NUMBER
  ========================== */

  const handleCopy = async (numero, provider) => {
    try {
      await navigator.clipboard.writeText(numero);
      setCopied(provider);

      setTimeout(() => {
        setCopied("");
      }, 2000);
    } catch (err) {
      console.error("Copie impossible :", err);
      alert("Impossible de copier le numéro.");
    }
  };

  /* ==========================
     PAYMENT
  ========================== */

  const handlePaiement = async (e) => {
    e.preventDefault();

    if (sending) return;

    if (!token) {
      navigate("/login");
      return;
    }

    if (!numeroClient.trim() || !montantEnvoye || !reference.trim()) {
      alert("Remplissez tous les champs.");
      return;
    }

    const montant = Number(montantEnvoye);

    if (!Number.isFinite(montant) || montant <= 0) {
      alert("Veuillez entrer un montant valide.");
      return;
    }

    const etape = paiements.find((p) => Number(p.step) === Number(step));

    if (!etape) {
      alert("Cette étape de paiement est introuvable.");
      return;
    }

    if (etape.status === "PAID") {
      alert("Cette étape a déjà été payée.");
      return;
    }

    if (
      etape.amountExpected != null &&
      montant < Number(etape.amountExpected)
    ) {
      alert("Le montant est inférieur à celui attendu pour cette étape.");
      return;
    }

    setSending(true);

    try {
      const res = await fetch(`${API_URL}/api/commandes/${id}/paiement-semi`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          step,
          numeroClient,
          montantEnvoye: montant,
          reference,
          service,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Erreur lors du paiement.");
        return;
      }

      toutSupprimer();
      navigate(`/merci/${id}`);
    } catch (err) {
      console.error(err);
      alert("Erreur serveur. Veuillez réessayer.");
    } finally {
      setSending(false);
    }
  };

  /* ==========================
     LOADING / ERROR
  ========================== */

  if (loading) {
    return (
      <Page $isdark={$isdark}>
        <LoaderWrapper>
          <Loader />
          <p>Préparation de votre paiement</p>
        </LoaderWrapper>
      </Page>
    );
  }

  if (!commande) {
    return (
      <Page $isdark={$isdark}>
        <Container>
          <ErrorBox $isdark={$isdark}>
            <FiAlertCircle />
            <h2>Commande introuvable</h2>
            <p>Nous ne pouvons pas retrouver cette commande.</p>
            <Button onClick={() => navigate("/panier")}>
              Retour au panier
            </Button>
          </ErrorBox>
        </Container>
      </Page>
    );
  }

  /* ==========================
     CALCULS
  ========================== */

  const totalSteps = paiements.length || 1;

  const paidSteps = paiements.filter((p) => p.status === "PAID").length;

  const progressPercent = (paidSteps / totalSteps) * 100;

  const totalCommande = Number(commande.total) || 0;

  const tousPayes = paiements.length > 0 && paidSteps === paiements.length;

  return (
    <Page $isdark={$isdark}>
      <Container>
        <BackButton
          type="button"
          $isdark={$isdark}
          onClick={() => navigate("/")}
        >
          <FiArrowLeft />
          Retour à la boutique
        </BackButton>

        <Intro>
          <Eyebrow>NUMA PRIVILEGE</Eyebrow>
          <Title>
            Votre paiement <span>en toute sérénité.</span>
          </Title>
          <Subtitle $isdark={$isdark}>
            Effectuez votre transfert, puis renseignez les informations
            nécessaires pour confirmer votre paiement.
          </Subtitle>
        </Intro>

        {!tousPayes && (
          <StatusBanner $isdark={$isdark}>
            <FiClock />
            <div>
              <strong>Votre paiement est en attente de confirmation</strong>
              <p>
                Effectuez le transfert vers l'un des numéros ci-dessous, puis
                soumettez votre référence de transaction.
              </p>
            </div>
          </StatusBanner>
        )}

        {tousPayes && (
          <StatusBanner $isdark={$isdark}>
            <FiCheckCircle />
            <div>
              <strong>Toutes les étapes sont payées</strong>
              <p>Votre échéancier de paiement est entièrement réglé.</p>
            </div>
          </StatusBanner>
        )}

        <Grid>
          <MainColumn>
            {/* NUMEROS DE PAIEMENT */}

            <Box $isdark={$isdark}>
              <BoxHeader $isdark={$isdark}>
                <BoxIcon $isdark={$isdark}>
                  <FiSmartphone />
                </BoxIcon>

                <BoxHeading $isdark={$isdark}>
                  <h2>Effectuer le transfert</h2>
                  <p>Choisissez votre service de paiement mobile.</p>
                </BoxHeading>
              </BoxHeader>

              <PaymentCards>
                <PaymentCard $isdark={$isdark}>
                  <ProviderTop>
                    <PaymentLogo src="/logosorange.png" alt="Orange Money" />
                    <ProviderLabel>Orange Money</ProviderLabel>
                  </ProviderTop>

                  <PaymentNumber>0700247693</PaymentNumber>
                  <ProviderDescription>
                    Numéro destinataire Orange Money
                  </ProviderDescription>

                  <CopyButton
                    type="button"
                    $isdark={$isdark}
                    onClick={() => handleCopy("0700247693", "orange")}
                  >
                    {copied === "orange" ? <FiCheck /> : <FiCopy />}
                    {copied === "orange" ? "Copié" : "Copier le numéro"}
                  </CopyButton>
                </PaymentCard>

                <PaymentCard $isdark={$isdark}>
                  <ProviderTop>
                    <PaymentLogo src="/logoswave.jpg" alt="Wave" />
                    <ProviderLabel>Wave</ProviderLabel>
                  </ProviderTop>

                  <PaymentNumber>0700247693</PaymentNumber>
                  <ProviderDescription>
                    Numéro destinataire Wave
                  </ProviderDescription>

                  <CopyButton
                    type="button"
                    $isdark={$isdark}
                    onClick={() => handleCopy("0700247693", "wave")}
                  >
                    {copied === "wave" ? <FiCheck /> : <FiCopy />}
                    {copied === "wave" ? "Copié" : "Copier le numéro"}
                  </CopyButton>
                </PaymentCard>
              </PaymentCards>
            </Box>

            {/* FORMULAIRE */}

            {!tousPayes && (
              <Box $isdark={$isdark}>
                <BoxHeader $isdark={$isdark}>
                  <BoxIcon $isdark={$isdark}>
                    <FiCreditCard />
                  </BoxIcon>

                  <BoxHeading $isdark={$isdark}>
                    <h2>Confirmer votre transfert</h2>
                    <p>Renseignez les détails de votre transaction.</p>
                  </BoxHeading>
                </BoxHeader>

                <form onSubmit={handlePaiement}>
                  <FieldLabel $isdark={$isdark}>Étape de paiement</FieldLabel>

                  <Select
                    $isdark={$isdark}
                    value={step}
                    onChange={(e) => setStep(Number(e.target.value))}
                    required
                  >
                    {paiements.map((p) => (
                      <option
                        key={p._id || p.step}
                        value={p.step}
                        disabled={p.status === "PAID"}
                      >
                        Étape {p.step}
                        {p.status === "PAID" ? " — Déjà payée" : ""}
                      </option>
                    ))}
                  </Select>

                  <FieldLabel $isdark={$isdark}>
                    Numéro utilisé pour le transfert
                  </FieldLabel>

                  <Input
                    $isdark={$isdark}
                    type="tel"
                    placeholder="+225XXXXXXXX"
                    value={numeroClient}
                    onChange={(e) => setNumeroClient(e.target.value)}
                    required
                  />

                  <FieldLabel $isdark={$isdark}>
                    Montant envoyé (FCFA)
                  </FieldLabel>

                  <Input
                    $isdark={$isdark}
                    type="number"
                    min="1"
                    placeholder="Montant transféré"
                    value={montantEnvoye}
                    onChange={(e) => setMontantEnvoye(e.target.value)}
                    required
                  />

                  {etapeSelectionnee && (
                    <p
                      style={{
                        marginTop: -10,
                        marginBottom: 20,
                        fontSize: 10,
                        color: $isdark ? "#AAAAAA" : "#666666",
                      }}
                    >
                      Montant attendu :{" "}
                      {Number(
                        etapeSelectionnee.amountExpected || 0,
                      ).toLocaleString("fr-FR")}{" "}
                      FCFA
                    </p>
                  )}

                  <FieldLabel $isdark={$isdark}>
                    Référence de transaction
                  </FieldLabel>

                  <Input
                    $isdark={$isdark}
                    type="text"
                    placeholder="Ex : référence du reçu de paiement"
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    required
                  />

                  <FieldLabel $isdark={$isdark}>Service utilisé</FieldLabel>

                  <Select
                    $isdark={$isdark}
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                  >
                    <option value="orange">Orange Money</option>
                    <option value="wave">Wave</option>
                  </Select>

                  <Button
                    type="submit"
                    disabled={
                      sending ||
                      !etapeSelectionnee ||
                      etapeSelectionnee.status === "PAID"
                    }
                  >
                    {sending ? "Envoi en cours..." : "Soumettre mon paiement"}
                    {!sending && <FiArrowRight />}
                  </Button>
                </form>
              </Box>
            )}

            {/* SUIVI DES ECHEANCES */}

            <Box $isdark={$isdark}>
              <TimelineHeader>
                <h2>Suivi de vos paiements</h2>
                <span>
                  {paidSteps}/{totalSteps} RÉGLÉ(S)
                </span>
              </TimelineHeader>

              <ProgressBar $isdark={$isdark}>
                <Progress $percent={progressPercent} $isdark={$isdark} />
              </ProgressBar>

              <Timeline>
                {paiements.map((p) => {
                  const paid = p.status === "PAID";
                  const active = !paid && Number(p.step) === Number(step);

                  return (
                    <TimelineItem key={p._id || p.step} $isdark={$isdark}>
                      <TimelineIcon
                        $paid={paid}
                        $active={active}
                        $isdark={$isdark}
                      >
                        {paid ? <FiCheck /> : <FaRegCircle />}
                      </TimelineIcon>

                      <StepInfo $isdark={$isdark}>
                        <div className="title">
                          <strong>Étape {p.step}</strong>
                          <Badge status={p.status} $isdark={$isdark}>
                            {paid
                              ? "Payé"
                              : p.status === "PENDING"
                                ? "En attente"
                                : p.status}
                          </Badge>
                        </div>

                        <div className="amount">
                          {Number(p.amountExpected || 0).toLocaleString(
                            "fr-FR",
                          )}{" "}
                          FCFA
                        </div>

                        <div className="description">
                          {paid
                            ? "Cette échéance a été réglée."
                            : active
                              ? "Étape actuellement sélectionnée."
                              : "En attente de votre transfert."}
                        </div>
                      </StepInfo>
                    </TimelineItem>
                  );
                })}
              </Timeline>
            </Box>
          </MainColumn>

          {/* RECAPITULATIF */}

          <Box $isdark={$isdark}>
            <BoxHeader $isdark={$isdark}>
              <BoxIcon $isdark={$isdark}>
                <FiCreditCard />
              </BoxIcon>

              <BoxHeading $isdark={$isdark}>
                <h2>Votre commande</h2>
                <p>Récapitulatif de votre achat.</p>
              </BoxHeading>
            </BoxHeader>

            {commande.panier?.map((item, index) => (
              <ProductLine
                key={item._id || item.produitId || index}
                $isdark={$isdark}
              >
                <div>
                  <div className="name">{item.nom}</div>
                  <div className="detail">Quantité : {item.quantite}</div>
                </div>

                <div className="price">
                  {(
                    Number(item.prix || 0) * Number(item.quantite || 0)
                  ).toLocaleString("fr-FR")}{" "}
                  FCFA
                </div>
              </ProductLine>
            ))}

            <TotalLine $isdark={$isdark}>
              <span>Total commande</span>
              <strong>{totalCommande.toLocaleString("fr-FR")} FCFA</strong>
            </TotalLine>

            <Trust $isdark={$isdark}>
              <div>
                <FiLock />
                Informations protégées
              </div>
              <div>
                <FiShield />
                Paiement suivi par NUMA
              </div>
              <div>
                <FiCheckCircle />
                Confirmation après vérification
              </div>
            </Trust>
          </Box>
        </Grid>
      </Container>
    </Page>
  );
}
