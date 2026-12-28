# City-wise booking model

Copyright (c) 2026 Kartik Gurnani. All rights reserved.

## The idea

Travellers think in cities: "Goa for a long weekend", "flights to Jaipur, hotel near Hawa Mahal, cab from the airport". The portal is organised the same way. **City is a first-class entity**, not a filter you apply after searching.

## City entity

- Identity: canonical name, slug (`/cities/goa`), aliases ("Bombay" → Mumbai), country/state, coordinates, timezone.
- Gateways: airports (IATA codes), railway stations, bus terminals — flights/trains/buses terminate here.
- Local layer: neighbourhoods/areas, hotels grouped by area, cab zones (airport, station, city centre, popular circuits), experiences.
- Content: guide, best time to visit, images, weather hooks, local tips (MongoDB documents, admin-editable).
- Bundles: curated flight+hotel+cab combinations with bundle pricing rules.

## City page (`/cities/:slug`)

One page answers the whole trip:
1. Flights **to** the city's gateways (dates, passengers, filters).
2. Hotels **in** the city (area, price, rating, amenities filters).
3. Cabs **within** the city (airport pickup/drop, station transfers, hourly circuits, point-to-point).
4. Experiences and day trips.
5. "Book the bundle" — combine components into one booking group with one itinerary.

## Search behaviour

- Autocomplete resolves city names, aliases, airport codes, and areas to the canonical city.
- Nearby-city suggestions use geo distance (Elasticsearch geo queries).
- Every offer carries `city_id`; results can be scoped city-first, then filtered by dates/party/price.

## Data ownership
City catalogue lives in PostgreSQL (identity, gateways, zones); city content/guides in MongoDB; city search/autocomplete in Elasticsearch; "similar cities" and semantic city search in Qdrant. See DATABASES.md.
