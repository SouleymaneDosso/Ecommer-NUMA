
import { useState } from "react";
import styled from "styled-components";
import {
  FiStar,
  FiUser,
  FiMessageCircle,
  FiSend,
  FiChevronDown,
  FiChevronUp,
  FiPlus,
} from "react-icons/fi";
import { Link } from "react-router-dom";

/* =============================
   WRAPPER
============================= */


const Wrapper = styled.section`
  width: 100%;
  margin-top: 4rem;
  padding: 2.5rem 0;
  border-top: 1px solid #DDDDDD;
  color: #000000;
`;

/* =============================
   HEADER
============================= */

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
`;

const HeaderLeft = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Eyebrow = styled.span`
  color: #777777;
  font-size: 9px;
  letter-spacing: 2px;
  text-transform: uppercase;
  font-weight: 600;
`;

const Heading = styled.h3`
  margin: 0;
  font-family: Georgia, serif;
  font-size: clamp(21px, 3vw, 27px);
  font-weight: 400;
  letter-spacing: -.7px;
  color: #000000;
`;

const ReviewCount = styled.span`
  color: #888888;
  font-size: 11px;
`;

/* =============================
   SUMMARY
============================= */

const Summary = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  padding: 16px 18px;
  margin-bottom: 18px;
  background: #F5F5F5;
  border: 1px solid #DDDDDD;
`;

const SummaryLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 11px;
`;

const Average = styled.span`
  color: #000000;
  font-family: Georgia, serif;
  font-size: 29px;
  font-weight: 400;
`;

const SummaryInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;

  span {
    color: #777777;
    font-size: 10px;
  }
`;

const Stars = styled.div`
  display: flex;
  gap: 3px;
  color: #000000;
`;

/* =============================
   COMMENTS CONTAINER
============================= */

const CommentsSection = styled.section`
  width: 100%;
  border: 1px solid #DDDDDD;
  background: #FFFFFF;
`;

const CommentsTop = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 18px;
  border-bottom: 1px solid #DDDDDD;

  span {
    color: #666666;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 1px;
    text-transform: uppercase;
  }
`;

const ScrollArea = styled.div`
  max-height: 440px;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: thin;
  scrollbar-color: #BBBBBB transparent;

  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: #BBBBBB;
    border-radius: 10px;
  }

  @media (max-width: 600px) {
    max-height: 380px;
  }
`;

/* =============================
   COMMENT CARD
============================= */

const CommentCard = styled.article`
  display: flex;
  gap: 12px;
  padding: 17px 18px;
  border-bottom: 1px solid #EEEEEE;
  animation: commentAppear .35s ease both;

  @keyframes commentAppear {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  &:last-child {
    border-bottom: none;
  }

  @media (max-width: 480px) {
    padding: 15px 13px;
    gap: 10px;
  }
`;

const Avatar = styled.div`
  width: 35px;
  height: 35px;
  min-width: 35px;
  border-radius: 50%;
  background: #F0F0F0;
  display: grid;
  place-items: center;
  color: #555555;

  svg {
    font-size: 15px;
  }
`;

const Content = styled.div`
  flex: 1;
  min-width: 0;
`;

const TopRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
`;

const UserName = styled.span`
  color: #000000;
  font-size: 11px;
  font-weight: 600;
`;

const DateText = styled.span`
  color: #999999;
  font-size: 9px;
`;

const CommentStars = styled.div`
  display: flex;
  gap: 2px;
  color: #000000;
`;

const Message = styled.p`
  margin: 9px 0 0;
  color: #666666;
  font-size: 11px;
  line-height: 1.9;
  overflow-wrap: anywhere;
`;

/* =============================
   EMPTY STATE
============================= */

const EmptyState = styled.div`
  padding: 35px 18px;
  text-align: center;
  color: #777777;

  svg {
    color: #666666;
    margin-bottom: 10px;
    font-size: 23px;
  }

  p {
    margin: 0;
    font-size: 11px;
    line-height: 1.8;
  }
`;

/* =============================
   LOAD MORE
============================= */

const LoadMore = styled.button`
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  padding: 14px;
  border: none;
  border-top: 1px solid #DDDDDD;
  background: #F5F5F5;
  color: #555555;
  font-family: inherit;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: .8px;
  text-transform: uppercase;
  cursor: pointer;
  transition: .2s;

  &:hover {
    color: #000000;
    background: #EEEEEE;
  }

  svg {
    font-size: 13px;
  }
`;

/* =============================
   FORM TOGGLE
============================= */

const FormToggle = styled.button`
  width: 100%;
  margin-top: 16px;
  padding: 15px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border: 1px solid #DDDDDD;
  background: #FFFFFF;
  color: #000000;
  font-family: inherit;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 1px;
  text-transform: uppercase;
  cursor: pointer;
  transition: .2s;

  &:hover {
    border-color: #000000;
    background: #F5F5F5;
  }

  svg {
    font-size: 15px;
  }
`;

/* =============================
   FORM
============================= */

const FormContainer = styled.div`
  margin-top: 12px;
  padding: 20px;
  background: #F5F5F5;
  border: 1px solid #DDDDDD;
  animation: formAppear .3s ease;

  @keyframes formAppear {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

const FormHeading = styled.div`
  margin-bottom: 18px;

  h4 {
    margin: 0 0 5px;
    font-family: Georgia, serif;
    font-size: 17px;
    font-weight: 400;
    color: #000000;
  }

  p {
    margin: 0;
    color: #777777;
    font-size: 10px;
    line-height: 1.7;
  }
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 15px;
`;

const Textarea = styled.textarea`
  width: 100%;
  box-sizing: border-box;
  min-height: 105px;
  padding: 13px;
  resize: vertical;
  border: 1px solid #DDDDDD;
  background: #FFFFFF;
  color: #000000;
  font-family: inherit;
  font-size: 16px;
  line-height: 1.7;
  outline: none;
  transition: border .2s;

  &::placeholder {
    color: #999999;
    font-size: 11px;
  }

  &:focus {
    border-color: #000000;
  }
`;

const RatingContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const RatingLabel = styled.span`
  font-size: 10px;
  color: #666666;
`;

const StarSelector = styled.div`
  display: flex;
  gap: 5px;
`;

const StarButton = styled.button`
  display: flex;
  padding: 2px;
  border: none;
  background: transparent;
  color: #000000;
  cursor: pointer;
  transition: transform .2s;

  &:hover {
    transform: scale(1.12);
  }

  &:focus-visible {
    outline: 2px solid #000000;
    outline-offset: 3px;
  }
`;

const FormFooter = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;

  @media (max-width: 480px) {
    flex-direction: column;
    align-items: stretch;
  }
`;

const CharacterCount = styled.span`
  color: #888888;
  font-size: 9px;
`;

const Button = styled.button`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  min-width: 155px;
  padding: 13px 17px;
  border: 1px solid #000000;
  background: #000000;
  color: #FFFFFF;
  font-family: inherit;
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 1px;
  text-transform: uppercase;
  cursor: pointer;
  transition: .25s;

  &:hover:not(:disabled) {
    background: #FFFFFF;
    border-color: #000000;
    color: #000000;
  }

  &:disabled {
    opacity: .5;
    cursor: not-allowed;
  }
`;

const AlertMessage = styled.div`
  padding: 12px;
  background: ${({ $success }) => $success ? "#F0F0F0" : "#E8E8E8"};
  border: 1px solid ${({ $success }) => $success ? "#CCCCCC" : "#BBBBBB"};
  color: #333333;
  font-size: 10px;
  line-height: 1.7;

  a {
    color: #000000;
    font-weight: 600;
    text-decoration: underline;
  }
`;


/* =============================
   COMPONENT
============================= */

export default function Comments({
  commentaires = [],
  produitId,
  userId,
}) {
  const [commentList, setCommentList] = useState(commentaires);
  const [texte, setTexte] = useState("");
  const [note, setNote] = useState(0);
  const [hover, setHover] = useState(0);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState("");
  const [success, setSuccess] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [visibleCount, setVisibleCount] = useState(4);

  const formatDate = (date) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "";

    return parsedDate.toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const averageRating = commentList.length
    ? (
        commentList.reduce(
          (total, comment) => total + Number(comment.rating || 0),
          0
        ) / commentList.length
      ).toFixed(1)
    : "0.0";

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    setAlert("");
    setSuccess(false);

    if (!token) {
      setAlert(
        <>
          Connectez-vous pour publier un avis.{" "}
          <Link to="/login">Se connecter</Link> ou{" "}
          <Link to="/signup">créer un compte</Link>.
        </>
      );
      return;
    }

    if (!texte.trim() || note === 0) {
      setAlert("Écrivez votre avis et sélectionnez une note.");
      return;
    }

    if (!produitId) {
      setAlert("Impossible d'identifier ce produit.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/produits/${produitId}/commentaires`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            message: texte.trim(),
            rating: note,
            user: userId || "Anonyme",
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.message || "Impossible de publier votre avis."
        );
      }

      setCommentList((prev) => [data, ...prev]);
      setVisibleCount((prev) => Math.max(prev, 4));
      setTexte("");
      setNote(0);
      setSuccess(true);
      setAlert("Merci ! Votre avis a bien été publié.");
      setShowForm(false);
    } catch (err) {
      console.error(err);
      setAlert(
        err.message || "Une erreur est survenue. Veuillez réessayer."
      );
    } finally {
      setLoading(false);
    }
  };

  const visibleComments = commentList.slice(0, visibleCount);
  const hasMore = visibleCount < commentList.length;

  return (
    <Wrapper>
      {/* HEADER */}

      <Header>
        <HeaderLeft>
          <Eyebrow>Votre expérience</Eyebrow>
          <Heading>Avis & commentaires</Heading>
          <ReviewCount>
            {commentList.length} avis client
            {commentList.length > 1 ? "s" : ""}
          </ReviewCount>
        </HeaderLeft>
      </Header>

      {/* NOTE MOYENNE */}

      <Summary>
        <SummaryLeft>
          <Average>{averageRating}</Average>

          <SummaryInfo>
            <Stars>
              {[1, 2, 3, 4, 5].map((star) => (
                <FiStar
                  key={star}
                  size={12}
                  fill={
                    star <= Math.round(Number(averageRating))
                      ? "currentColor"
                      : "transparent"
                  }
                />
              ))}
            </Stars>

            <span>
              {commentList.length > 0
                ? "Note moyenne des clients"
                : "Aucune note pour le moment"}
            </span>
          </SummaryInfo>
        </SummaryLeft>

        <FiMessageCircle
          size={19}
          color="#b18e5d"
        />
      </Summary>

      {/* SECTION INDÉPENDANTE DES COMMENTAIRES */}

      <CommentsSection>
        <CommentsTop>
          <span>Les avis clients</span>
          <span>{commentList.length} avis</span>
        </CommentsTop>

        <ScrollArea>
          {commentList.length > 0 ? (
            visibleComments.map((c, i) => (
              <CommentCard key={c._id || i}>
                <Avatar>
                  <FiUser />
                </Avatar>

                <Content>
                  <TopRow>
                    <UserName>
                      {c.user || "Client NUMA"}
                    </UserName>

                    {c.createdAt && (
                      <DateText>
                        {formatDate(c.createdAt)}
                      </DateText>
                    )}
                  </TopRow>

                  <CommentStars
                    aria-label={`Note : ${c.rating} sur 5`}
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <FiStar
                        key={star}
                        size={11}
                        fill={
                          star <= Number(c.rating)
                            ? "currentColor"
                            : "transparent"
                        }
                      />
                    ))}
                  </CommentStars>

                  <Message>{c.message}</Message>
                </Content>
              </CommentCard>
            ))
          ) : (
            <EmptyState>
              <FiMessageCircle />
              <p>
                Aucun avis pour le moment.
                <br />
                Soyez le premier à partager votre expérience.
              </p>
            </EmptyState>
          )}
        </ScrollArea>

        {/* AFFICHAGE PROGRESSIF */}

        {hasMore && (
          <LoadMore
            type="button"
            onClick={() =>
              setVisibleCount((prev) =>
                Math.min(prev + 4, commentList.length)
              )
            }
          >
            <FiPlus />
            Voir {Math.min(4, commentList.length - visibleCount)} avis de plus
          </LoadMore>
        )}
      </CommentsSection>

      {/* OUVERTURE FORMULAIRE */}

      <FormToggle
        type="button"
        onClick={() => {
          setShowForm((prev) => !prev);
          setAlert("");
        }}
        aria-expanded={showForm}
      >
        <span>
          {showForm ? "Fermer le formulaire" : "Écrire un avis"}
        </span>

        {showForm ? <FiChevronUp /> : <FiChevronDown />}
      </FormToggle>

      {/* FORMULAIRE */}

      {showForm && (
        <FormContainer>
          <FormHeading>
            <h4>Votre expérience</h4>
            <p>
              Partagez votre avis avec les autres clients.
            </p>
          </FormHeading>

          <Form onSubmit={handleSubmit}>
            <Textarea
              placeholder="Écrivez votre commentaire..."
              value={texte}
              onChange={(e) => setTexte(e.target.value)}
              maxLength={1500}
            />

            <RatingContainer>
              <RatingLabel>Votre note</RatingLabel>

              <StarSelector>
                {[1, 2, 3, 4, 5].map((value) => (
                  <StarButton
                    key={value}
                    type="button"
                    aria-label={`Donner ${value} étoile${value > 1 ? "s" : ""}`}
                    aria-pressed={note === value}
                    onClick={() => setNote(value)}
                    onMouseEnter={() => setHover(value)}
                    onMouseLeave={() => setHover(0)}
                  >
                    <FiStar
                      size={22}
                      fill={
                        value <= (hover || note)
                          ? "currentColor"
                          : "transparent"
                      }
                    />
                  </StarButton>
                ))}
              </StarSelector>
            </RatingContainer>

            {alert && (
              <AlertMessage $success={success}>
                {alert}
              </AlertMessage>
            )}

            <FormFooter>
              <CharacterCount>
                {texte.length}/1500 caractères
              </CharacterCount>

              <Button type="submit" disabled={loading}>
                {loading ? "Publication..." : "Publier mon avis"}
                {!loading && <FiSend size={13} />}
              </Button>
            </FormFooter>
          </Form>
        </FormContainer>
      )}

      {success && !showForm && alert && (
        <AlertMessage $success>
          {alert}
        </AlertMessage>
      )}
    </Wrapper>
  );
}
