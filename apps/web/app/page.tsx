import { OfferCard } from "@/components/OfferCard";
import { RepricingGateDemo } from "@/components/RepricingGateDemo";
import { demoOffers } from "@/lib/demo-offers";

export default function HomePage() {
  const attentionCount = demoOffers.filter(
    (offer) => offer.status === "STALE" || offer.status === "SUSPECT" || offer.status === "DUPLICATE" || offer.status === "UNVERIFIED",
  ).length;

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="#offers" aria-label="Travel Portal home">
          <span className="brand-mark" aria-hidden="true">T</span>
          <span>travel<span className="brand-accent">portal</span></span>
        </a>
        <nav className="top-nav" aria-label="Primary navigation">
          <a className="active" href="#offers">Search</a>
          <a href="/deals">Deals</a>
          <a href="#how-checks-work">How checks work</a>
          <a href="/flight-calendar">Flight calendar</a>
        </nav>
        <span className="preview-pill"><span aria-hidden="true" /> Preview</span>
      </header>

      <section className="hero" aria-labelledby="page-title">
        <p className="eyebrow">TRAVEL WITH MORE CLARITY</p>
        <h1 id="page-title">Compare offers.<br /><span>See what was checked.</span></h1>
        <p className="hero-copy">
          Provider prices stay in control. Advisory checks help surface stale or unusual offers and explain what to confirm.
        </p>
      </section>

      <section className="demo-notice" aria-label="Preview data notice">
        <span className="notice-icon" aria-hidden="true">i</span>
        <p><strong>UI preview with sample offers.</strong> No live supplier or AI services are connected yet.</p>
      </section>

      <section className="trip-summary" aria-label="Example search">
        <div className="trip-route">
          <span className="trip-label">EXAMPLE SEARCH</span>
          <strong>New Delhi <span aria-hidden="true">→</span> Goa</strong>
        </div>
        <span className="trip-divider" aria-hidden="true" />
        <div className="trip-detail"><span>DATES</span><strong>16–19 Jan 2027</strong></div>
        <span className="trip-divider" aria-hidden="true" />
        <div className="trip-detail"><span>TRAVELLERS</span><strong>1 adult · 2 nights</strong></div>
        <span className="trip-kind">Flights + stays</span>
      </section>

      <section id="offers" className="results-section" aria-labelledby="results-title">
        <div className="results-heading">
          <div>
            <p className="eyebrow">PRICE CHECK PREVIEW</p>
            <h2 id="results-title">Example offers</h2>
          </div>
          <p className="results-count">{demoOffers.length} sample offers <span>·</span> {attentionCount} need attention or a fresh check</p>
        </div>

        <div className="offer-list">
          {demoOffers.map((offer) => <OfferCard key={offer.id} offer={offer} />)}
        </div>
      </section>

      <RepricingGateDemo />

      <section id="how-checks-work" className="trust-note" aria-labelledby="trust-title">
        <div className="trust-icon" aria-hidden="true">✓</div>
        <div>
          <h2 id="trust-title">An AI check never sets your price</h2>
          <p>The amount shown is the provider quote. The provider must confirm availability and re-price before booking. If AI verification is unavailable, the provider offer can still be shown with its source and an “unverified” label.</p>
        </div>
      </section>

      <footer className="page-footer">
        <span>Travel Management Portal</span>
        <span>Preview uses illustrative data only</span>
      </footer>
    </main>
  );
}
