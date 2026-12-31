import {
  formatCheckedAt,
  formatINR,
  statusPresentation,
  type SearchOffer,
} from "@/lib/price-check";

export function OfferCard({ offer }: { offer: SearchOffer }) {
  const presentation = statusPresentation[offer.status];
  const isUnverified = offer.status === "UNVERIFIED";

  return (
    <article className="offer-card" aria-labelledby={`${offer.id}-title`}>
      <div className="offer-main">
        <div className="offer-type-row">
          <span className="offer-type">{offer.category}</span>
          <span className="provider-source">
            <span className="source-dot" aria-hidden="true" />
            Provider price · {offer.providerName}
          </span>
        </div>
        <h3 id={`${offer.id}-title`}>{offer.title}</h3>
        <p className="offer-subtitle">{offer.subtitle}</p>
        <ul className="attribute-list" aria-label="Offer details">
          {offer.attributes.map((attribute) => (
            <li key={attribute}>{attribute}</li>
          ))}
        </ul>
      </div>

      <div className="offer-price-block">
        <span className="price-label">Provider quote</span>
        <strong className="offer-price">{formatINR(offer.amount)}</strong>
        <span className="price-note">Re-price with provider before booking</span>
      </div>

      <section
        className={`verification-panel ${presentation.className}`}
        aria-label={`Price verification: ${presentation.title}`}
      >
        <div className="verification-heading">
          <span className="status-mark" aria-hidden="true" />
          <div>
            <p className="verification-eyebrow">AI advisory check</p>
            <h4>{presentation.label}</h4>
          </div>
          {!isUnverified && typeof offer.confidence === "number" ? (
            <span className="confidence">{Math.round(offer.confidence * 100)}% confidence</span>
          ) : null}
        </div>
        <p className="verification-explanation">{offer.explanation}</p>
        <div className="verification-meta">
          <span>{isUnverified ? "No check recorded" : "Checked"}</span>
          {offer.checkedAt ? <time dateTime={offer.checkedAt}>{formatCheckedAt(offer.checkedAt)}</time> : null}
        </div>
      </section>
    </article>
  );
}
