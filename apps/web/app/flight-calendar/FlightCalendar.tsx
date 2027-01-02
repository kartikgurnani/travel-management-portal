"use client";

import { useMemo, useState } from "react";
import {
  cheapestFareByCarrier,
  cheapestFarePerDay,
  flightRouteFixtures,
  generateSampleMonthFares,
} from "@/lib/demo-flight-calendar";
import styles from "./flight-calendar.module.css";

const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const weekdayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function monthLabel(monthValue: string) {
  const [year, month] = monthValue.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(Date.UTC(year, month - 1, 1)));
}

function calendarCells(monthValue: string) {
  const [year, month] = monthValue.split("-").map(Number);
  const days = new Date(year, month, 0).getDate();
  const mondayFirstOffset = (new Date(year, month - 1, 1).getDay() + 6) % 7;
  const cells: (number | null)[] = [
    ...Array.from({ length: mondayFirstOffset }, () => null),
    ...Array.from({ length: days }, (_, index) => index + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, index) => cells.slice(index * 7, index * 7 + 7));
}

function dateKey(monthValue: string, day: number) {
  return `${monthValue}-${String(day).padStart(2, "0")}`;
}

export function FlightCalendar() {
  const [originCode, setOriginCode] = useState(flightRouteFixtures[0].originCode);
  const [destinationCode, setDestinationCode] = useState(flightRouteFixtures[0].destinationCode);
  const [month, setMonth] = useState("2027-01");
  const [selectedCarrier, setSelectedCarrier] = useState("All airlines");
  const [selectedDate, setSelectedDate] = useState("2027-01-16");

  const route = flightRouteFixtures.find((item) => item.originCode === originCode && item.destinationCode === destinationCode)
    ?? flightRouteFixtures[0];
  const originOptions = [...new Map(flightRouteFixtures.map((item) => [item.originCode, { city: item.originCity, code: item.originCode }])).values()];
  const destinationOptions = flightRouteFixtures.filter((item) => item.originCode === originCode);

  const fares = useMemo(() => generateSampleMonthFares(route, ...month.split("-").map(Number) as [number, number]), [route, month]);
  const dailyLowest = useMemo(() => cheapestFarePerDay(fares, selectedCarrier === "All airlines" ? undefined : selectedCarrier), [fares, selectedCarrier]);
  const carrierLowest = useMemo(() => cheapestFareByCarrier(fares), [fares]);
  const carriers = route.carriers.map((carrier) => carrier.name);
  const chosenDateFares = fares.filter((fare) => fare.date === selectedDate && (selectedCarrier === "All airlines" || fare.carrier === selectedCarrier))
    .sort((a, b) => a.amount - b.amount);
  const monthCheapest = carrierLowest[0];
  const weeks = calendarCells(month);

  function changeOrigin(nextOrigin: string) {
    const nextRoute = flightRouteFixtures.find((item) => item.originCode === nextOrigin) ?? flightRouteFixtures[0];
    setOriginCode(nextOrigin);
    setDestinationCode(nextRoute.destinationCode);
    setSelectedCarrier("All airlines");
    setSelectedDate(`${month}-01`);
  }

  return (
    <main className={styles.shell}>
      <header className={styles.topbar}>
        <a className={styles.brand} href="/" aria-label="Travel Portal home">travel<span>portal</span></a>
        <nav aria-label="Primary navigation">
          <a href="/">Search preview</a>
          <a href="/deals">Deals</a>
          <a className={styles.active} href="/flight-calendar" aria-current="page">Flight calendar</a>
        </nav>
        <span className={styles.previewPill}>Preview</span>
      </header>

      <section className={styles.hero} aria-labelledby="calendar-title">
        <p className={styles.eyebrow}>MONTHLY FLIGHT PRICES</p>
        <h1 id="calendar-title">See the month. <span>Choose your day.</span></h1>
        <p>Compare example fares across dates and carriers for a selected city pair.</p>
      </section>

      <div className={styles.notice} role="status">
        <strong>Illustrative preview only.</strong> Every fare and carrier below is fictional sample data. No airline or travel provider is queried, and these are not bookable prices.
      </div>

      <section className={styles.controls} aria-label="Flight calendar search options">
        <label>From
          <select value={originCode} onChange={(event) => changeOrigin(event.target.value)}>
            {originOptions.map((option) => <option value={option.code} key={option.code}>{option.city} ({option.code})</option>)}
          </select>
        </label>
        <span className={styles.routeArrow} aria-hidden="true">→</span>
        <label>To
          <select value={destinationCode} onChange={(event) => { setDestinationCode(event.target.value); setSelectedDate(`${month}-01`); }}>
            {destinationOptions.map((option) => <option value={option.destinationCode} key={option.destinationCode}>{option.destinationCity} ({option.destinationCode})</option>)}
          </select>
        </label>
        <label>Month
          <input type="month" value={month} onChange={(event) => { setMonth(event.target.value || "2027-01"); setSelectedDate(`${event.target.value || "2027-01"}-01`); }} />
        </label>
        <label>Airline
          <select value={selectedCarrier} onChange={(event) => setSelectedCarrier(event.target.value)}>
            <option>All airlines</option>
            {carriers.map((carrier) => <option key={carrier}>{carrier}</option>)}
          </select>
        </label>
      </section>

      <div className={styles.routeSummary}>
        <div><span className={styles.routeCode}>{route.originCode}</span><strong>{route.originCity}</strong><span className={styles.routeCity}>Origin city</span></div>
        <span className={styles.routeLine} aria-hidden="true">────────→</span>
        <div><span className={styles.routeCode}>{route.destinationCode}</span><strong>{route.destinationCity}</strong><span className={styles.routeCity}>Destination city</span></div>
        <span className={styles.tripType}>One way · Sample calendar</span>
      </div>

      <section className={styles.calendarSection} aria-labelledby="month-title">
        <div className={styles.sectionHeading}>
          <div><p className={styles.eyebrow}>LOWEST SAMPLE FARE BY DEPARTURE DATE</p><h2 id="month-title">{monthLabel(month)}</h2></div>
          <div className={styles.monthSummary}><span>Lowest example in this fixture month</span><strong>{currency.format(monthCheapest.amount)}</strong><small>{monthCheapest.carrier} · {monthCheapest.date}</small></div>
        </div>

        <div className={styles.calendar} role="grid" aria-label={`${monthLabel(month)} sample flight fare calendar`}>
          <div className={styles.weekRow} role="row">
            {weekdayNames.map((day) => <div className={styles.weekday} role="columnheader" key={day}>{day}</div>)}
          </div>
          {weeks.map((week, weekIndex) => (
            <div className={styles.weekRow} role="row" key={`week-${weekIndex}`}>
              {week.map((day, dayIndex) => {
                if (!day) return <div className={styles.emptyCell} role="gridcell" aria-disabled="true" key={`empty-${weekIndex}-${dayIndex}`} />;
                const key = dateKey(month, day);
                const fare = dailyLowest.get(key);
                const pressed = selectedDate === key;
                return (
                  <div className={styles.dayCell} role="gridcell" key={key}>
                    <button
                      type="button"
                      className={`${styles.dayButton}${pressed ? ` ${styles.selectedDay}` : ""}`}
                      aria-pressed={pressed}
                      aria-label={`${key}, lowest sample fare ${fare ? currency.format(fare.amount) : "not available"}${fare ? ` on ${fare.carrier}` : ""}`}
                      onClick={() => setSelectedDate(key)}
                    >
                      <span className={styles.dayNumber}>{day}</span>
                      <strong>{fare ? currency.format(fare.amount) : "—"}</strong>
                      <small>{fare?.carrier ?? "No sample"}</small>
                    </button>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <p className={styles.calendarHint}>Select a day to compare the example carrier fares. Prices are fixture values, not live availability.</p>
      </section>

      <section className={styles.compareSection} aria-labelledby="carrier-title">
        <div className={styles.sectionHeading}>
          <div><p className={styles.eyebrow}>AIRLINE COMPARISON</p><h2 id="carrier-title">Lowest sample fare by carrier</h2></div>
          <span className={styles.sampleTag}>Not a market-wide ranking</span>
        </div>
        <div className={styles.carrierGrid}>
          {carrierLowest.map((fare, index) => (
            <article className={`${styles.carrierCard}${index === 0 ? ` ${styles.carrierBest}` : ""}`} key={fare.carrier}>
              <span className={styles.rank}>{index === 0 ? "Lowest example" : `Carrier ${index + 1}`}</span>
              <h3>{fare.carrier}</h3>
              <strong>{currency.format(fare.amount)}</strong>
              <p>Lowest sample fare shown · {fare.date}</p>
              <small>{fare.stops} · Example times {fare.departureTime}–{fare.arrivalTime}</small>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.selectedSection} aria-live="polite" aria-labelledby="selected-title">
        <div className={styles.sectionHeading}>
          <div><p className={styles.eyebrow}>SELECTED DATE</p><h2 id="selected-title">{selectedDate}</h2></div>
          <span className={styles.sampleTag}>{chosenDateFares.length} sample flight {chosenDateFares.length === 1 ? "option" : "options"}</span>
        </div>
        <div className={styles.flightList}>
          {chosenDateFares.map((fare) => (
            <article className={styles.flightRow} key={`${fare.date}-${fare.carrier}`}>
              <div><span className={styles.carrierName}>{fare.carrier}</span><small>{fare.stops} · {fare.departureTime}–{fare.arrivalTime}</small></div>
              <div className={styles.flightPrice}><strong>{currency.format(fare.amount)}</strong><small>Illustrative total fare</small></div>
            </article>
          ))}
          {chosenDateFares.length === 0 ? <p className={styles.emptyState}>No sample fare matches this day and airline filter.</p> : null}
        </div>
        <p className={styles.repriceNote}>A production calendar must show provider and freshness details and re-price the selected flight with its original provider before booking.</p>
      </section>

      <footer className={styles.footer}>
        <span>Travel Management Portal · UI prototype</span>
        <span>Mock data only · no live airline search, fare alert, or booking integration</span>
      </footer>
    </main>
  );
}
