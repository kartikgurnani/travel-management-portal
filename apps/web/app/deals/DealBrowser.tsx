"use client";

import { useMemo, useState } from "react";
import { demoDeals, dealCategories } from "@/lib/demo-deals";
import styles from "./deals.module.css";

const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function DealBrowser() {
  const [category, setCategory] = useState<(typeof dealCategories)[number]>("All deals");
  const [destination, setDestination] = useState("All destinations");
  const destinations = ["All destinations", ...new Set(demoDeals.map((deal) => deal.destination))];

  const filteredDeals = useMemo(() => demoDeals
    .filter((deal) => category === "All deals" || deal.category === category)
    .filter((deal) => destination === "All destinations" || deal.destination === destination)
    .sort((a, b) => a.amount - b.amount), [category, destination]);

  const flightDeals = filteredDeals.filter((deal) => deal.category === "Flight");

  return (
    <main className={styles.shell}>
      <header className={styles.topbar}>
        <a className={styles.brand} href="/" aria-label="Travel Portal home">travel<span>portal</span></a>
        <nav aria-label="Primary navigation">
          <a href="/">Search preview</a>
          <a className={styles.active} href="/deals" aria-current="page">Deals</a>
          <a href="/flight-calendar">Flight calendar</a>
        </nav>
        <span className={styles.previewPill}>Preview</span>
      </header>

      <section className={styles.hero} aria-labelledby="deals-title">
        <p className={styles.eyebrow}>TRAVEL DEALS PREVIEW</p>
        <h1 id="deals-title">Find a trip worth <span>looking forward to.</span></h1>
        <p>Browse example flight, stay, and package cards. Live supplier feeds and booking are not connected.</p>
      </section>

      <div className={styles.notice} role="status">
        <strong>Sample data only.</strong> Prices below are illustrative fixtures, not current fares, discounts, or bookable offers.
      </div>

      <section className={styles.featured} aria-labelledby="featured-title">
        <div className={styles.sectionHeading}>
          <div><p className={styles.eyebrow}>CURATED IDEAS</p><h2 id="featured-title">Hot deal picks</h2></div>
          <span className={styles.sampleTag}>Illustrative preview</span>
        </div>
        <div className={styles.featuredGrid}>
          <article className={`${styles.featureCard} ${styles.featurePrimary}`}>
            <span className={styles.cardKicker}>FLIGHT IDEA</span>
            <h3>Goa, whenever you are ready</h3>
            <p>Example route from New Delhi. Choose dates and confirm the live quote in a future connected search.</p>
            <span className={styles.featureDestination}>GOA · SAMPLE ONLY</span>
          </article>
          <article className={styles.featureCard}>
            <span className={styles.cardKicker}>CITY BREAK</span>
            <h3>Udaipur stay idea</h3>
            <p>Example hotel listing concept. Property, room, availability, and dates still need to be selected.</p>
            <span className={styles.featureDestination}>UDAIPUR · SAMPLE ONLY</span>
          </article>
          <article className={styles.featureCard}>
            <span className={styles.cardKicker}>TRIP BUNDLE</span>
            <h3>Kochi getaway idea</h3>
            <p>Example bundle card. A future bundle must re-check each component with its original supplier.</p>
            <span className={styles.featureDestination}>KOCHI · SAMPLE ONLY</span>
          </article>
        </div>
      </section>

      <section className={styles.dealSection} aria-labelledby="cheap-flights-title">
        <div className={styles.sectionHeading}>
          <div><p className={styles.eyebrow}>LOWEST SAMPLE FARES</p><h2 id="cheap-flights-title">Cheap flights</h2></div>
          <p className={styles.sectionIntro}>A future page will compare permitted supplier quotes for matching routes and dates.</p>
        </div>

        <div className={styles.filters}>
          <label>Deal type
            <select value={category} onChange={(event) => setCategory(event.target.value as (typeof dealCategories)[number])}>
              {dealCategories.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label>Destination
            <select value={destination} onChange={(event) => setDestination(event.target.value)}>
              {destinations.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <span className={styles.resultCount} aria-live="polite">{filteredDeals.length} example {filteredDeals.length === 1 ? "deal" : "deals"}</span>
        </div>

        <div className={styles.dealGrid}>
          {filteredDeals.map((deal) => (
            <article className={styles.dealCard} key={deal.id}>
              <div className={styles.dealTopline}><span className={styles.category}>{deal.category}</span><span>Sample listing</span></div>
              <h3>{deal.title}</h3>
              <p className={styles.route}>{deal.origin ? `${deal.origin} → ` : ""}{deal.destination}</p>
              <p className={styles.description}>{deal.description}</p>
              <div className={styles.priceRow}><span>Illustrative amount</span><strong>{money.format(deal.amount)}</strong></div>
              <p className={styles.meta}>{deal.supplier} · {deal.travelWindow}</p>
              <span className={styles.nonLive}>Not a live quote · not bookable</span>
            </article>
          ))}
        </div>
        {filteredDeals.length === 0 ? <p className={styles.empty} role="status">No sample deals match these filters.</p> : null}

        <div className={styles.airlineNote}>
          <div><p className={styles.eyebrow}>CHEAP FLIGHTS PAGE</p><h3>Compare before you commit</h3></div>
          <p>{flightDeals.length} illustrative flight {flightDeals.length === 1 ? "example" : "examples"} match the current filters. A live version must show provider attribution, price freshness, baggage and fare conditions, and a link to verify the current offer.</p>
        </div>
      </section>

      <footer className={styles.footer}>
        <span>Travel Management Portal · UI prototype</span>
        <span>All data is illustrative. Live supplier and CRM connections are not configured.</span>
      </footer>
    </main>
  );
}
