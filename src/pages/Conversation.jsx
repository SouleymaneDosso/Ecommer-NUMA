import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FiArrowLeft,
  FiCheck,
  FiCheckCircle,
  FiChevronDown,
  FiMessageCircle,
  FiSend,
  FiTrash2,
  FiAlertCircle,
  FiX,
  FiUser,
  FiTruck,
  FiClock,
} from "react-icons/fi";
import { socket } from "../services/socket";

export default function Conversation({ role = "client" }) {
  const navigate = useNavigate();
  const { commandeId } = useParams();
  const API_URL = import.meta.env.VITE_API_URL || "";

  const typeUtilisateur = role === "livreur" ? "livreur" : "client";
  const token = localStorage.getItem(
    typeUtilisateur === "livreur" ? "tokenLivreur" : "token",
  );

  const messagesContainerRef = useRef(null);
  const conversationIdRef = useRef(null);
  const messagesRef = useRef([]);
  const estEnBasRef = useRef(true);

  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [nouveauMessage, setNouveauMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [envoiEnCours, setEnvoiEnCours] = useState(false);
  const [erreur, setErreur] = useState("");
  const [messageInfo, setMessageInfo] = useState("");
  const [suppressionEnCours, setSuppressionEnCours] = useState(null);
  const [confirmationSuppression, setConfirmationSuppression] = useState(null);
  const [estEnBas, setEstEnBas] = useState(true);
  const [nouveauxMessages, setNouveauxMessages] = useState(0);

  const utilisateurConnecte = useMemo(() => {
    if (!token) return null;
    try {
      const parts = token.split(".");
      if (parts.length !== 3) return null;
      const payload = JSON.parse(
        atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")),
      );
      return payload.userId
        ? { id: payload.userId, type: typeUtilisateur }
        : null;
    } catch {
      return null;
    }
  }, [token, typeUtilisateur]);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);
  useEffect(() => {
    estEnBasRef.current = estEnBas;
  }, [estEnBas]);
  useEffect(() => {
    conversationIdRef.current = conversation?._id || null;
  }, [conversation?._id]);

  const fetchAPI = useCallback(
    async (url, options = {}) => {
      if (!token) throw new Error("Token d'authentification manquant.");
      const response = await fetch(url, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          ...(options.headers || {}),
        },
      });
      let data = null;
      try {
        data = await response.json();
      } catch {
        /* réponse vide */
      }
      if (!response.ok)
        throw new Error(data?.message || `Erreur HTTP ${response.status}`);
      return data;
    },
    [token],
  );

  const estMonMessage = useCallback(
    (message) => {
      if (!message?.expediteur || !utilisateurConnecte) return false;
      return (
        message.expediteur.type === utilisateurConnecte.type &&
        String(message.expediteur.id) === String(utilisateurConnecte.id)
      );
    },
    [utilisateurConnecte],
  );

  const scrollVersBas = useCallback((smooth = true) => {
    messagesContainerRef.current?.scrollTo({
      top: messagesContainerRef.current.scrollHeight,
      behavior: smooth ? "smooth" : "auto",
    });
  }, []);

  const verifierSiEnBas = useCallback(() => {
    const el = messagesContainerRef.current;
    const proche =
      !el || el.scrollHeight - el.scrollTop - el.clientHeight < 100;
    estEnBasRef.current = proche;
    setEstEnBas(proche);
    if (proche) setNouveauxMessages(0);
    return proche;
  }, []);

  useEffect(() => {
    const el = messagesContainerRef.current;
    if (!el) return;
    const onScroll = () => verifierSiEnBas();
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [verifierSiEnBas, loading]);

  const chargerConversation = useCallback(async () => {
    if (!commandeId) {
      setErreur("Identifiant de commande manquant.");
      return null;
    }
    if (!token) {
      setErreur(
        typeUtilisateur === "livreur"
          ? "Vous devez être connecté en tant que livreur."
          : "Vous devez être connecté en tant que client.",
      );
      return null;
    }
    try {
      const data = await fetchAPI(`${API_URL}/api/conversations`, {
        method: "POST",
        body: JSON.stringify({ commandeId }),
      });
      if (!data?.conversation?._id)
        throw new Error(
          "La conversation n'a pas été retournée par le serveur.",
        );
      conversationIdRef.current = data.conversation._id;
      setConversation(data.conversation);
      return data.conversation;
    } catch (error) {
      console.error("ERREUR CHARGEMENT CONVERSATION :", error);
      setErreur(error.message || "Impossible de charger la conversation.");
      return null;
    }
  }, [API_URL, commandeId, fetchAPI, token, typeUtilisateur]);

  const chargerMessages = useCallback(
    async (id, afficherErreur = true) => {
      if (!id) return null;
      try {
        const data = await fetchAPI(
          `${API_URL}/api/conversations/${id}/messages`,
          { method: "GET" },
        );
        const incoming = data?.messages || [];
        setMessages((current) => {
          const map = new Map();
          current.forEach((m) => {
            if (m?._id) map.set(String(m._id), m);
          });
          incoming.forEach((m) => {
            if (m?._id) map.set(String(m._id), m);
          });
          return Array.from(map.values()).sort(
            (a, b) => new Date(a.date) - new Date(b.date),
          );
        });
        return incoming;
      } catch (error) {
        console.error("ERREUR CHARGEMENT MESSAGES :", error);
        if (afficherErreur)
          setErreur(error.message || "Impossible de récupérer les messages.");
        return null;
      }
    },
    [API_URL, fetchAPI],
  );

  const marquerMessagesCommeLus = useCallback(
    async (id) => {
      if (!id) return;
      try {
        await fetchAPI(`${API_URL}/api/conversations/${id}/messages/read`, {
          method: "PATCH",
        });
        setMessages((current) =>
          current.map((m) => (!estMonMessage(m) ? { ...m, lu: true } : m)),
        );
      } catch (error) {
        console.error("ERREUR MARQUAGE MESSAGES LUS :", error);
      }
    },
    [API_URL, fetchAPI, estMonMessage],
  );

  useEffect(() => {
    let actif = true;
    const init = async () => {
      setErreur("");
      setLoading(true);
      const conv = await chargerConversation();
      if (!actif) return;
      if (!conv?._id) {
        setLoading(false);
        return;
      }
      setLoading(false);
      const loaded = await chargerMessages(conv._id, true);
      if (!actif) return;
      marquerMessagesCommeLus(conv._id);
      if (loaded?.length) {
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            scrollVersBas(false);
            verifierSiEnBas();
          }),
        );
      }
    };
    init();
    return () => {
      actif = false;
    };
  }, [
    chargerConversation,
    chargerMessages,
    marquerMessagesCommeLus,
    scrollVersBas,
    verifierSiEnBas,
  ]);

  useEffect(() => {
    if (!utilisateurConnecte?.id || !commandeId) return;

    const rejoindreRooms = () => {
      socket.emit("join_room", utilisateurConnecte.id);
      socket.emit("join_commande", commandeId);
    };

    const handleNouveauMessage = (data) => {
      if (
        !data?.nouveauMessage ||
        String(data.commandeId) !== String(commandeId)
      )
        return;
      const currentId = conversationIdRef.current;
      if (
        currentId &&
        data.conversationId &&
        String(data.conversationId) !== String(currentId)
      )
        return;
      const message = data.nouveauMessage;
      if (!message?._id) return;

      setMessages((current) => {
        if (current.some((m) => String(m._id) === String(message._id)))
          return current;
        return [...current, message].sort(
          (a, b) => new Date(a.date) - new Date(b.date),
        );
      });

      if (estMonMessage(message)) return;
      const el = messagesContainerRef.current;
      const nearBottom =
        !el || el.scrollHeight - el.scrollTop - el.clientHeight < 100;
      if (nearBottom) {
        requestAnimationFrame(() => scrollVersBas(true));
        if (currentId) marquerMessagesCommeLus(currentId);
      } else {
        setNouveauxMessages((n) => n + 1);
        setMessageInfo("Nouveau message reçu.");
        window.setTimeout(() => setMessageInfo(""), 3000);
      }
    };

    const handleMessagesLus = (data) => {
      if (!data) return;
      if (data.commandeId && String(data.commandeId) !== String(commandeId))
        return;
      const currentId = conversationIdRef.current;
      if (
        currentId &&
        data.conversationId &&
        String(data.conversationId) !== String(currentId)
      )
        return;
      setMessages((current) =>
        current.map((m) => (estMonMessage(m) ? { ...m, lu: true } : m)),
      );
    };

    const handleMessageSupprime = (data) => {
      if (!data?.messageId) return;
      if (data.commandeId && String(data.commandeId) !== String(commandeId))
        return;
      const currentId = conversationIdRef.current;
      if (
        currentId &&
        data.conversationId &&
        String(data.conversationId) !== String(currentId)
      )
        return;
      setMessages((current) =>
        current.filter((m) => String(m._id) !== String(data.messageId)),
      );
      if (data.derniermessage !== undefined) {
        setConversation((current) =>
          current
            ? { ...current, derniermessage: data.derniermessage }
            : current,
        );
      }
    };

    socket.on("connect", rejoindreRooms);
    socket.on("nouveau_message", handleNouveauMessage);
    socket.on("messages_lus", handleMessagesLus);
    socket.on("message_supprime", handleMessageSupprime);
    if (socket.connected) rejoindreRooms();

    return () => {
      socket.off("connect", rejoindreRooms);
      socket.off("nouveau_message", handleNouveauMessage);
      socket.off("messages_lus", handleMessagesLus);
      socket.off("message_supprime", handleMessageSupprime);
      socket.emit("leave_commande", commandeId);
    };
  }, [
    commandeId,
    utilisateurConnecte?.id,
    estMonMessage,
    marquerMessagesCommeLus,
    scrollVersBas,
  ]);

  useEffect(() => {
    if (!conversation?._id) return;
    const id = conversation._id;
    const interval = window.setInterval(async () => {
      const el = messagesContainerRef.current;
      const wasAtBottom =
        !el || el.scrollHeight - el.scrollTop - el.clientHeight < 100;
      const oldMessages = messagesRef.current;
      const refreshed = await chargerMessages(id, false);
      if (!refreshed) return;
      const oldIds = new Set(oldMessages.map((m) => String(m._id)));
      const incoming = refreshed.filter(
        (m) => !oldIds.has(String(m._id)) && !estMonMessage(m),
      );
      if (incoming.length && wasAtBottom) {
        requestAnimationFrame(() => scrollVersBas(true));
        setNouveauxMessages(0);
        marquerMessagesCommeLus(id);
      } else if (incoming.length) {
        setNouveauxMessages((n) => n + incoming.length);
      } else if (wasAtBottom) {
        setNouveauxMessages(0);
        marquerMessagesCommeLus(id);
      }
    }, 5000);
    return () => window.clearInterval(interval);
  }, [
    conversation?._id,
    chargerMessages,
    estMonMessage,
    marquerMessagesCommeLus,
    scrollVersBas,
  ]);

  const envoyerMessage = async (event) => {
    event?.preventDefault();
    const texte = nouveauMessage.trim();
    if (!texte) return;
    if (!conversation?._id) {
      setErreur("Conversation introuvable.");
      return;
    }
    if (texte.length > 1000) {
      setErreur("Le message ne peut pas dépasser 1000 caractères.");
      return;
    }

    try {
      setEnvoiEnCours(true);
      setErreur("");
      setMessageInfo("");
      const data = await fetchAPI(
        `${API_URL}/api/conversations/${conversation._id}/messages`,
        {
          method: "POST",
          body: JSON.stringify({ message: texte }),
        },
      );
      if (data?.nouveauMessage) {
        setMessages((current) => {
          if (
            current.some(
              (m) => String(m._id) === String(data.nouveauMessage._id),
            )
          )
            return current;
          return [...current, data.nouveauMessage].sort(
            (a, b) => new Date(a.date) - new Date(b.date),
          );
        });
      } else {
        await chargerMessages(conversation._id, false);
      }
      setConversation((current) =>
        current ? { ...current, derniermessage: texte } : current,
      );
      setNouveauMessage("");
      requestAnimationFrame(() =>
        requestAnimationFrame(() => scrollVersBas(true)),
      );
      setNouveauxMessages(0);
    } catch (error) {
      console.error("ERREUR ENVOI MESSAGE :", error);
      setErreur(error.message || "Impossible d'envoyer le message.");
    } finally {
      setEnvoiEnCours(false);
    }
  };

  const supprimerMessage = async (messageId) => {
    if (!conversation?._id || !messageId) return;
    try {
      setSuppressionEnCours(messageId);
      setErreur("");
      const data = await fetchAPI(
        `${API_URL}/api/conversations/${conversation._id}/messages/${messageId}`,
        { method: "DELETE" },
      );
      if (data?.conversation) {
        setConversation(data.conversation);
        if (Array.isArray(data.conversation.messages))
          setMessages(data.conversation.messages);
        else
          setMessages((current) =>
            current.filter((m) => String(m._id) !== String(messageId)),
          );
      } else {
        setMessages((current) =>
          current.filter((m) => String(m._id) !== String(messageId)),
        );
      }
      setConfirmationSuppression(null);
      setMessageInfo("Message supprimé.");
      window.setTimeout(() => setMessageInfo(""), 2500);
    } catch (error) {
      console.error("ERREUR SUPPRESSION MESSAGE :", error);
      setErreur(error.message || "Impossible de supprimer le message.");
    } finally {
      setSuppressionEnCours(null);
    }
  };

  const formaterHeure = (date) => {
    if (!date || Number.isNaN(new Date(date).getTime())) return "";
    return new Date(date).toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };
  const formaterJour = (date) => {
    if (!date || Number.isNaN(new Date(date).getTime())) return "";
    return new Date(date).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const messagesAvecSeparateurs = [];
  let dernierJour = null;
  messages.forEach((message) => {
    const jour = new Date(message.date).toLocaleDateString("fr-FR");
    if (jour !== dernierJour) {
      messagesAvecSeparateurs.push({
        type: "date",
        id: `date-${jour}`,
        date: message.date,
      });
      dernierJour = jour;
    }
    messagesAvecSeparateurs.push({ type: "message", ...message });
  });

  const interlocuteurEstLivreur = typeUtilisateur === "client";

  if (loading) {
    return (
      <div className="conversation-page">
        <style>{styles}</style>
        <div className="conversation-loading">
          <span className="loading-spinner" />
          <strong>Ouverture de la conversation</strong>
          <span>Connexion en cours…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="conversation-page">
      <style>{styles}</style>
      <section className="conversation-app">
        <header className="conversation-header">
          <button
            className="icon-button back-button"
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Retour"
          >
            <FiArrowLeft />
          </button>
          <div className="person-avatar">
            {interlocuteurEstLivreur ? <FiTruck /> : <FiUser />}
          </div>
          <div className="header-identity">
            <strong>
              {interlocuteurEstLivreur ? "Votre livreur" : "Votre client"}
            </strong>
            <span>
              <i className="status-dot" /> Conversation active
            </span>
          </div>
          <div className="order-chip">
            <FiClock />
            <span>
              Commande <b>#{String(commandeId || "").slice(-6)}</b>
            </span>
          </div>
        </header>

        {(erreur || messageInfo) && (
          <div
            className={`conversation-alert ${erreur ? "alert-error" : "alert-success"}`}
            role="status"
          >
            {erreur ? <FiAlertCircle /> : <FiCheckCircle />}
            <span>{erreur || messageInfo}</span>
            {erreur && (
              <button
                type="button"
                onClick={() => setErreur("")}
                aria-label="Fermer"
              >
                <FiX />
              </button>
            )}
          </div>
        )}

        <main className="chat-panel">
          <div className="chat-topline">
            <div>
              <span className="eyebrow">MESSAGERIE</span>
              <h1>Votre conversation</h1>
            </div>
            <span className="secure-label">
              <span /> Échange privé
            </span>
          </div>

          <div className="messages-viewport" ref={messagesContainerRef}>
            {messages.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <FiMessageCircle />
                </div>
                <h2>La conversation commence ici</h2>
                <p>
                  Envoyez un premier message pour échanger avec{" "}
                  {interlocuteurEstLivreur ? "votre livreur" : "votre client"}.
                </p>
              </div>
            ) : (
              <div className="messages-list">
                {messagesAvecSeparateurs.map((item) => {
                  if (item.type === "date") {
                    return (
                      <div className="date-separator" key={item.id}>
                        <span>{formaterJour(item.date)}</span>
                      </div>
                    );
                  }
                  const monMessage = estMonMessage(item);
                  return (
                    <div
                      className={`message-row ${monMessage ? "message-own" : "message-theirs"}`}
                      key={item._id}
                    >
                      <div className="message-content">
                        {!monMessage && (
                          <span className="message-sender">
                            {interlocuteurEstLivreur ? "Livreur" : "Client"}
                          </span>
                        )}
                        <div
                          className={`message-bubble ${monMessage ? "bubble-own" : "bubble-theirs"}`}
                        >
                          <p>{item.message}</p>
                          <div className="message-meta">
                            <time>{formaterHeure(item.date)}</time>
                            {monMessage && (
                              <span
                                className={`read-state ${item.lu === true ? "is-read" : ""}`}
                                title={item.lu === true ? "Lu" : "Envoyé"}
                              >
                                {item.lu === true ? (
                                  <>
                                    <FiCheck />
                                    <FiCheck />
                                  </>
                                ) : (
                                  <FiCheck />
                                )}
                              </span>
                            )}
                          </div>
                        </div>
                        {monMessage && (
                          <button
                            className="delete-message"
                            type="button"
                            onClick={() => setConfirmationSuppression(item._id)}
                            disabled={suppressionEnCours === item._id}
                            aria-label="Supprimer le message"
                          >
                            <FiTrash2 /> Supprimer
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {!estEnBas && nouveauxMessages > 0 && (
              <button
                className="new-messages-button"
                type="button"
                onClick={() => {
                  scrollVersBas(true);
                  setNouveauxMessages(0);
                  if (conversation?._id)
                    marquerMessagesCommeLus(conversation._id);
                }}
              >
                <FiChevronDown />
                {nouveauxMessages} nouveau{nouveauxMessages > 1 ? "x" : ""}{" "}
                message{nouveauxMessages > 1 ? "s" : ""}
              </button>
            )}
          </div>

          <form className="composer" onSubmit={envoyerMessage}>
            <div className="composer-field">
              <textarea
                value={nouveauMessage}
                onChange={(event) => {
                  setNouveauMessage(event.target.value);
                  setErreur("");
                }}
                onInput={(event) => {
                  event.currentTarget.style.height = "auto";
                  event.currentTarget.style.height = `${Math.min(event.currentTarget.scrollHeight, 132)}px`;
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    envoyerMessage(event);
                  }
                }}
                placeholder="Écrivez votre message…"
                maxLength={1000}
                rows={1}
                disabled={envoiEnCours || !conversation}
                aria-label="Votre message"
              />
              <span className="character-count">
                {nouveauMessage.length}/1000
              </span>
            </div>
            <button
              className="send-button"
              type="submit"
              disabled={envoiEnCours || !nouveauMessage.trim() || !conversation}
              aria-label="Envoyer le message"
            >
              {envoiEnCours ? (
                <span className="button-spinner" />
              ) : (
                <>
                  <span>Envoyer</span>
                  <FiSend />
                </>
              )}
            </button>
          </form>
          <div className="composer-footer">
            <span>Entrée pour envoyer</span>
            <i>·</i>
            <span>Maj + Entrée pour un retour à la ligne</span>
          </div>
        </main>
      </section>

      {confirmationSuppression && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !suppressionEnCours)
              setConfirmationSuppression(null);
          }}
        >
          <section
            className="confirm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
          >
            <div className="modal-icon">
              <FiTrash2 />
            </div>
            <h2 id="delete-title">Supprimer ce message ?</h2>
            <p>
              Cette action supprimera définitivement le message de la
              conversation.
            </p>
            <div className="modal-actions">
              <button
                className="cancel-button"
                type="button"
                onClick={() => setConfirmationSuppression(null)}
                disabled={suppressionEnCours !== null}
              >
                Annuler
              </button>
              <button
                className="confirm-button"
                type="button"
                onClick={() => supprimerMessage(confirmationSuppression)}
                disabled={suppressionEnCours !== null}
              >
                {suppressionEnCours ? (
                  <span className="button-spinner" />
                ) : (
                  <>
                    <FiTrash2 /> Supprimer
                  </>
                )}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

const styles = `
  * { box-sizing: border-box; }
  .conversation-page {
    --ink: #17221f;
    --muted: #78847f;
    --line: #e8eeeb;
    --green: #16845b;
    --green-dark: #106b49;
    min-height: 100dvh;
    width: 100%;
    padding: clamp(12px, 3vw, 34px);
    display: flex;
    justify-content: center;
    align-items: stretch;
    color: var(--ink);
    background:
      radial-gradient(ellipse at 8% 0%, rgba(35, 164, 111, .09), transparent 34%),
      #f4f7f5;
    font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  }
  .conversation-app {
    width: min(100%, 1040px);
    min-height: min(850px, calc(100dvh - 2 * clamp(12px, 3vw, 34px)));
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border: 1px solid rgba(222, 232, 226, .9);
    border-radius: 24px;
    background: #fff;
    box-shadow: 0 24px 70px rgba(27, 56, 42, .09);
  }
  .conversation-header {
    min-height: 82px;
    padding: 16px 24px;
    display: flex;
    align-items: center;
    gap: 15px;
    border-bottom: 1px solid var(--line);
    background: rgba(255,255,255,.96);
  }
  .icon-button {
    width: 40px; height: 40px; flex: 0 0 40px;
    display: grid; place-items: center;
    border: 1px solid var(--line); border-radius: 13px;
    color: #53635b; background: #fff; cursor: pointer;
    transition: .2s ease;
  }
  .icon-button:hover { color: var(--green); background: #f3faf6; border-color: #cce8d9; }
  .icon-button svg { width: 19px; height: 19px; }
  .person-avatar {
    width: 46px; height: 46px; flex: 0 0 46px;
    display: grid; place-items: center; border-radius: 16px;
    color: var(--green); background: #e9f6ef;
  }
  .person-avatar svg { width: 22px; height: 22px; }
  .header-identity { min-width: 0; display: flex; flex-direction: column; gap: 5px; }
  .header-identity strong { font-size: 15px; font-weight: 750; letter-spacing: -.2px; }
  .header-identity > span { display: flex; align-items: center; gap: 7px; color: var(--muted); font-size: 12px; }
  .status-dot, .secure-label span { width: 7px; height: 7px; display: inline-block; border-radius: 50%; background: #20ae72; box-shadow: 0 0 0 3px #e7f7ee; }
  .order-chip {
    margin-left: auto; display: flex; align-items: center; gap: 8px;
    padding: 9px 12px; border: 1px solid var(--line); border-radius: 12px;
    color: #718078; background: #fbfcfb; font-size: 11px; white-space: nowrap;
  }
  .order-chip svg { width: 14px; height: 14px; }
  .order-chip b { color: #34463c; font-weight: 750; }
  .conversation-alert {
    margin: 14px 24px 0; padding: 11px 13px; border-radius: 12px;
    display: flex; align-items: center; gap: 9px; font-size: 13px;
  }
  .conversation-alert > svg { flex: 0 0 auto; }
  .conversation-alert span { flex: 1; }
  .conversation-alert button { border: 0; background: transparent; color: inherit; cursor: pointer; display: grid; place-items: center; }
  .alert-error { color: #a53b36; background: #fff1f0; border: 1px solid #f8d9d6; }
  .alert-success { color: #18744f; background: #edf9f2; border: 1px solid #d5efdf; }
  .chat-panel { flex: 1; min-height: 0; display: flex; flex-direction: column; }
  .chat-topline {
    padding: 23px 30px 18px; display: flex; justify-content: space-between; align-items: center;
    border-bottom: 1px solid #f0f3f1;
  }
  .eyebrow { color: var(--green); font-size: 9px; font-weight: 800; letter-spacing: 1.5px; }
  .chat-topline h1 { margin: 5px 0 0; font-size: clamp(18px, 2vw, 22px); letter-spacing: -.65px; font-weight: 760; }
  .secure-label { display: inline-flex; align-items: center; gap: 8px; color: #849089; font-size: 11px; }
  .secure-label span { width: 6px; height: 6px; box-shadow: none; }
  .messages-viewport {
    position: relative; flex: 1; min-height: 300px; overflow-y: auto;
    padding: 24px clamp(16px, 5vw, 58px) 28px;
    background-color: #fbfcfb;
    background-image: radial-gradient(#e7eeea .7px, transparent .7px);
    background-size: 18px 18px;
    overscroll-behavior: contain;
    scrollbar-width: thin; scrollbar-color: #d5e2da transparent;
  }
  .messages-list { width: 100%; max-width: 760px; margin: 0 auto; display: flex; flex-direction: column; gap: 15px; }
  .date-separator { display: flex; align-items: center; justify-content: center; margin: 5px 0 8px; }
  .date-separator span {
    padding: 6px 12px; border: 1px solid #e8eeea; border-radius: 20px;
    color: #839088; background: rgba(255,255,255,.92); font-size: 10px; font-weight: 650;
  }
  .message-row { display: flex; width: 100%; }
  .message-own { justify-content: flex-end; }
  .message-theirs { justify-content: flex-start; }
  .message-content { max-width: min(76%, 520px); display: flex; flex-direction: column; gap: 5px; }
  .message-own .message-content { align-items: flex-end; }
  .message-theirs .message-content { align-items: flex-start; }
  .message-sender { padding-left: 4px; color: #87938c; font-size: 10px; font-weight: 700; }
  .message-bubble { min-width: 84px; padding: 11px 14px 8px; border-radius: 17px; box-shadow: 0 3px 10px rgba(25, 53, 38, .035); }
  .bubble-own { color: #fff; background: linear-gradient(135deg, #16845b, #11744f); border-bottom-right-radius: 5px; }
  .bubble-theirs { color: #26352d; background: #fff; border: 1px solid #e9efeb; border-bottom-left-radius: 5px; }
  .message-bubble p { margin: 0; font-size: 13px; line-height: 1.55; white-space: pre-wrap; overflow-wrap: anywhere; }
  .message-meta { margin-top: 5px; display: flex; align-items: center; justify-content: flex-end; gap: 5px; }
  .message-meta time { font-size: 9px; opacity: .68; }
  .read-state { position: relative; display: inline-flex; align-items: center; color: rgba(255,255,255,.7); }
  .read-state svg { width: 12px; height: 12px; stroke-width: 2.5; }
  .read-state.is-read { color: #b9f1d3; gap: 0; }
  .read-state.is-read svg + svg { margin-left: -7px; }
  .delete-message {
    display: inline-flex; align-items: center; gap: 5px; padding: 3px 5px;
    border: 0; color: #9aa59e; background: transparent; cursor: pointer; font-size: 10px;
    opacity: .65; transition: .2s ease;
  }
  .delete-message:hover { color: #c34d47; opacity: 1; }
  .delete-message:disabled { opacity: .4; cursor: wait; }
  .delete-message svg { width: 11px; height: 11px; }
  .empty-state { min-height: 290px; height: 100%; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; padding: 30px 18px; }
  .empty-icon { width: 66px; height: 66px; display: grid; place-items: center; border-radius: 22px; color: var(--green); background: #eaf6ef; }
  .empty-icon svg { width: 29px; height: 29px; }
  .empty-state h2 { margin: 18px 0 7px; font-size: 17px; letter-spacing: -.4px; }
  .empty-state p { max-width: 310px; margin: 0; color: #8a968f; font-size: 12px; line-height: 1.65; }
  .new-messages-button {
    position: sticky; bottom: 12px; left: 50%; transform: translateX(-50%);
    margin: 18px auto 0; padding: 10px 15px; display: flex; align-items: center; gap: 7px;
    border: 0; border-radius: 30px; color: #fff; background: #172c22;
    box-shadow: 0 8px 24px rgba(16, 45, 29, .2); cursor: pointer; font-size: 11px; font-weight: 700;
  }
  .new-messages-button svg { width: 14px; height: 14px; }
  .composer {
    display: flex; align-items: flex-end; gap: 12px;
    padding: 17px clamp(15px, 4vw, 34px) 10px;
    border-top: 1px solid var(--line); background: #fff;
  }
  .composer-field {
    flex: 1; min-width: 0; min-height: 48px; display: flex; align-items: flex-end; gap: 10px;
    padding: 10px 13px; border: 1px solid #e5ece7; border-radius: 15px;
    background: #f8faf8; transition: border-color .2s, box-shadow .2s;
  }
  .composer-field:focus-within { border-color: #9bd1b4; box-shadow: 0 0 0 3px rgba(22,132,91,.08); background: #fff; }
  .composer-field textarea {
    width: 100%; min-width: 0; max-height: 132px; min-height: 25px; resize: none;
    padding: 2px 0; border: 0; outline: 0; color: #26372e; background: transparent;
    font: inherit; font-size: 13px; line-height: 1.55;
  }
  .composer-field textarea::placeholder { color: #a0aaa4; }
  .composer-field textarea:disabled { opacity: .6; }
  .character-count { padding-bottom: 2px; color: #a0aaa4; font-size: 9px; white-space: nowrap; }
  .send-button {
    height: 48px; min-width: 112px; padding: 0 17px; display: inline-flex; align-items: center; justify-content: center; gap: 10px;
    border: 0; border-radius: 14px; color: #fff; background: var(--green);
    box-shadow: 0 5px 14px rgba(22,132,91,.18); cursor: pointer; font: inherit; font-size: 12px; font-weight: 750;
    transition: .2s ease;
  }
  .send-button:hover:not(:disabled) { background: var(--green-dark); transform: translateY(-1px); }
  .send-button:disabled { color: #a8b3ac; background: #e9eeeb; box-shadow: none; cursor: not-allowed; }
  .send-button svg { width: 15px; height: 15px; }
  .composer-footer { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 0 12px 13px; color: #a0aaa4; font-size: 9px; }
  .composer-footer i { font-style: normal; color: #c5cec8; }
  .conversation-loading { width: min(360px, 90vw); min-height: 210px; margin: auto; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; border: 1px solid #e5eee8; border-radius: 22px; background: #fff; box-shadow: 0 18px 50px rgba(27,56,42,.08); }
  .conversation-loading strong { margin-top: 8px; font-size: 15px; }
  .conversation-loading > span:last-child { color: #8b9790; font-size: 12px; }
  .loading-spinner, .button-spinner { width: 23px; height: 23px; border: 2px solid #dceee3; border-top-color: var(--green); border-radius: 50%; animation: conversation-spin .7s linear infinite; }
  .button-spinner { width: 17px; height: 17px; border-color: rgba(255,255,255,.35); border-top-color: #fff; }
  @keyframes conversation-spin { to { transform: rotate(360deg); } }
  .modal-backdrop { position: fixed; inset: 0; z-index: 1000; display: grid; place-items: center; padding: 18px; background: rgba(15, 29, 22, .48); backdrop-filter: blur(5px); }
  .confirm-modal { width: min(100%, 390px); padding: 27px; border: 1px solid rgba(255,255,255,.7); border-radius: 22px; background: #fff; box-shadow: 0 25px 80px rgba(0,0,0,.2); text-align: center; animation: modal-in .18s ease-out; }
  @keyframes modal-in { from { opacity: 0; transform: translateY(8px) scale(.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
  .modal-icon { width: 52px; height: 52px; margin: 0 auto 15px; display: grid; place-items: center; border-radius: 17px; color: #c44e48; background: #fff0ef; }
  .modal-icon svg { width: 22px; height: 22px; }
  .confirm-modal h2 { margin: 0; font-size: 18px; letter-spacing: -.4px; }
  .confirm-modal p { margin: 9px 0 23px; color: #829087; font-size: 12px; line-height: 1.6; }
  .modal-actions { display: flex; gap: 9px; }
  .modal-actions button { min-height: 43px; flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: 7px; border-radius: 12px; cursor: pointer; font: inherit; font-size: 12px; font-weight: 700; }
  .cancel-button { border: 1px solid #e5ebe7; color: #53635a; background: #fff; }
  .confirm-button { border: 1px solid #c94d47; color: #fff; background: #c94d47; }
  .modal-actions button:disabled { opacity: .6; cursor: wait; }
  .confirm-button svg { width: 14px; height: 14px; }

  @media (min-width: 1200px) {
    .conversation-app { min-height: min(880px, calc(100dvh - 68px)); }
  }
  @media (max-width: 640px) {
    .conversation-page { min-height: 100dvh; padding: 0; background: #fff; }
    .conversation-app { width: 100%; min-height: 100dvh; border: 0; border-radius: 0; box-shadow: none; }
    .conversation-header { min-height: 70px; padding: 11px 13px; gap: 10px; }
    .back-button { width: 36px; height: 36px; flex-basis: 36px; border-radius: 11px; }
    .person-avatar { width: 40px; height: 40px; flex-basis: 40px; border-radius: 14px; }
    .header-identity strong { font-size: 13px; }
    .header-identity > span { font-size: 10px; }
    .order-chip { padding: 7px 8px; gap: 5px; border-radius: 10px; font-size: 9px; }
    .order-chip svg { width: 12px; height: 12px; }
    .chat-topline { padding: 17px 17px 14px; }
    .chat-topline h1 { font-size: 18px; }
    .secure-label { font-size: 9px; gap: 6px; }
    .messages-viewport { min-height: 0; padding: 18px 13px 22px; }
    .messages-list { gap: 13px; }
    .message-content { max-width: 86%; }
    .message-bubble { padding: 10px 12px 7px; border-radius: 15px; }
    .message-bubble p { font-size: 13px; }
    .composer { gap: 8px; padding: 11px 12px 8px; }
    .composer-field { min-height: 46px; padding: 9px 10px; border-radius: 13px; }
    .composer-field textarea { font-size: 13px; }
    .character-count { font-size: 8px; }
    .send-button { width: 47px; min-width: 47px; height: 46px; padding: 0; border-radius: 13px; }
    .send-button > span:not(.button-spinner) { display: none; }
    .send-button svg { width: 18px; height: 18px; }
    .composer-footer { padding-bottom: max(10px, env(safe-area-inset-bottom)); font-size: 8px; }
    .conversation-alert { margin: 10px 12px 0; font-size: 11px; }
    .empty-state { min-height: 240px; }
  }
  @media (max-width: 370px) {
    .order-chip { max-width: 105px; white-space: normal; line-height: 1.3; }
    .order-chip svg { display: none; }
    .secure-label { display: none; }
    .composer-footer { gap: 5px; font-size: 7px; }
    .message-content { max-width: 91%; }
  }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { scroll-behavior: auto !important; animation-duration: .01ms !important; transition-duration: .01ms !important; }
  }
`;
