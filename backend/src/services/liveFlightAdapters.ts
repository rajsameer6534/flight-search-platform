import { FlightItinerary, FlightSegment, CabinClass } from '../types/flight';
import { findAirport } from './flightEngine';
import airlinesData from '../data/airlines.json';

const airlinesList = airlinesData as any[];

function getAirlineMeta(code: string) {
  const cleanCode = (code || '6E').toUpperCase();
  const found = airlinesList.find((a) => a.code === cleanCode);
  if (found) return found;

  const names: Record<string, string> = {
    '6E': 'IndiGo',
    'AI': 'Air India',
    'IX': 'Air India Express',
    'QP': 'Akasa Air',
    'SG': 'SpiceJet',
    'UK': 'Vistara',
    'EK': 'Emirates',
    'GF': 'Gulf Air',
    'FZ': 'flydubai',
    'BA': 'British Airways',
    'AF': 'Air France',
    'LH': 'Lufthansa',
    'QR': 'Qatar Airways',
    'SQ': 'Singapore Airlines',
  };

  return {
    code: cleanCode,
    name: names[cleanCode] || `${cleanCode} Airlines`,
    logo: `https://images.kiwi.com/airlines/64/${cleanCode}.png`,
    isLCC: ['6E', 'IX', 'QP', 'SG', 'FZ'].includes(cleanCode),
  };
}

export class TravelpayoutsAdapter {
  private static defaultToken = process.env.TRAVELPAYOUTS_TOKEN || 'da663a570ea06dd8f3b85b9c370e7d8f';

  public static async fetchLiveFlights(
    origin: string,
    destination: string,
    date: string,
    cabin: CabinClass = 'economy',
    adults: number = 1,
    customToken?: string
  ): Promise<FlightItinerary[]> {
    const token = customToken || this.defaultToken;
    const originAirport = findAirport(origin);
    const destAirport = findAirport(destination);

    if (!originAirport || !destAirport) return [];

    const originIata = originAirport.iata.toUpperCase();
    const destIata = destAirport.iata.toUpperCase();

    // Format date: YYYY-MM or YYYY-MM-DD
    const monthStr = date ? date.slice(0, 7) : new Date().toISOString().slice(0, 7);

    const results: FlightItinerary[] = [];

    try {
      // 1. Query Aviasales v3 prices for dates endpoint
      const urlV3 = `https://api.travelpayouts.com/aviasales/v3/prices_for_dates?origin=${originIata}&destination=${destIata}&departure_at=${monthStr}&currency=inr&token=${token}`;

      const res = await fetch(urlV3, {
        headers: { 'Accept-Encoding': 'gzip, deflate' },
      });

      if (res.ok) {
        const json = await res.json();
        if (json?.data && Array.isArray(json.data) && json.data.length > 0) {
          json.data.forEach((item: any, idx: number) => {
            const rawPrice = item.price || item.value;
            if (!rawPrice) return;

            const fare = Math.round(Number(rawPrice) * adults);
            const airlineCode = (item.airline || '6E').toUpperCase();
            const airlineMeta = getAirlineMeta(airlineCode);
            const flightNumber = `${airlineCode}-${item.flight_number || 1000 + idx * 19}`;

            const depTime = item.departure_at ? new Date(item.departure_at).toISOString() : `${date}T06:00:00.000Z`;
            const durationMin = item.duration_to || item.duration || 140;
            const arrTime = new Date(new Date(depTime).getTime() + durationMin * 60000).toISOString();
            const stops = item.transfers ?? item.number_of_changes ?? 0;

            const bookingUrl = item.link
              ? `https://www.aviasales.com${item.link}`
              : `https://www.google.com/travel/flights?q=flights%20from%20${originIata}%20to%20${destIata}%20on%20${date}`;

            const seg: FlightSegment = {
              flightNumber,
              airline: airlineMeta.name,
              airlineCode: airlineMeta.code,
              airlineLogo: airlineMeta.logo,
              origin: originAirport.iata,
              originCity: originAirport.city,
              originAirportName: originAirport.name,
              destination: destAirport.iata,
              destinationCity: destAirport.city,
              destinationAirportName: destAirport.name,
              departureTime: depTime,
              arrivalTime: arrTime,
              durationMinutes: durationMin,
              aircraft: 'Airbus A320neo / Boeing 737',
              cabin,
              seatsRemaining: 4 + (idx % 6),
            };

            results.push({
              id: `tp_${originIata}_${destIata}_${airlineCode}_${idx}`,
              flightNumber,
              airline: airlineMeta.name,
              airlineCode: airlineMeta.code,
              airlineLogo: airlineMeta.logo,
              origin: originAirport.iata,
              originCity: originAirport.city,
              destination: destAirport.iata,
              destinationCity: destAirport.city,
              departure: depTime,
              arrival: arrTime,
              durationMinutes: durationMin,
              stops,
              fare,
              currency: 'INR',
              cabin,
              seatsRemaining: seg.seatsRemaining,
              segments: [seg],
              bookingDeeplink: bookingUrl,
              refundable: !airlineMeta.isLCC,
              baggageIncluded: true,
              emissionsKg: Math.round(durationMin * 1.05),
              qualityScore: Number((8.2 + (airlineMeta.isLCC ? 0.3 : 1.1) - (stops > 0 ? 0.8 : 0)).toFixed(1)),
            });
          });
        }
      }
    } catch (e) {
      console.warn('[TravelpayoutsAdapter] Error fetching live flight prices:', e);
    }

    // 2. Fallback to v2 latest prices if v3 had 0 cached results
    if (results.length === 0) {
      try {
        const urlV2 = `https://api.travelpayouts.com/v2/prices/latest?origin=${originIata}&destination=${destIata}&currency=inr&period_type=year&limit=15&sorting=price&token=${token}`;
        const res2 = await fetch(urlV2, {
          headers: { 'Accept-Encoding': 'gzip, deflate' },
        });

        if (res2.ok) {
          const json2 = await res2.json();
          if (json2?.data && Array.isArray(json2.data) && json2.data.length > 0) {
            json2.data.forEach((item: any, idx: number) => {
              const rawPrice = item.value;
              if (!rawPrice) return;

              const fare = Math.round(Number(rawPrice) * adults);
              const airlineCode = (item.airline || '6E').toUpperCase();
              const airlineMeta = getAirlineMeta(airlineCode);
              const flightNumber = `${airlineCode}-${item.flight_number || 2000 + idx * 13}`;

              const depTime = item.departure_at ? new Date(item.departure_at).toISOString() : `${date}T08:00:00.000Z`;
              const durationMin = item.duration || 150;
              const arrTime = new Date(new Date(depTime).getTime() + durationMin * 60000).toISOString();
              const stops = item.number_of_changes || 0;

              const seg: FlightSegment = {
                flightNumber,
                airline: airlineMeta.name,
                airlineCode: airlineMeta.code,
                airlineLogo: airlineMeta.logo,
                origin: originAirport.iata,
                originCity: originAirport.city,
                originAirportName: originAirport.name,
                destination: destAirport.iata,
                destinationCity: destAirport.city,
                destinationAirportName: destAirport.name,
                departureTime: depTime,
                arrivalTime: arrTime,
                durationMinutes: durationMin,
                aircraft: 'Airbus A320neo',
                cabin,
                seatsRemaining: 5,
              };

              results.push({
                id: `tp_v2_${originIata}_${destIata}_${airlineCode}_${idx}`,
                flightNumber,
                airline: airlineMeta.name,
                airlineCode: airlineMeta.code,
                airlineLogo: airlineMeta.logo,
                origin: originAirport.iata,
                originCity: originAirport.city,
                destination: destAirport.iata,
                destinationCity: destAirport.city,
                departure: depTime,
                arrival: arrTime,
                durationMinutes: durationMin,
                stops,
                fare,
                currency: 'INR',
                cabin,
                seatsRemaining: 5,
                segments: [seg],
                bookingDeeplink: `https://www.google.com/travel/flights?q=flights%20from%20${originIata}%20to%20${destIata}%20on%20${date}`,
                refundable: !airlineMeta.isLCC,
                baggageIncluded: true,
                emissionsKg: Math.round(durationMin * 1.05),
                qualityScore: 8.5,
              });
            });
          }
        }
      } catch (e) {
        console.warn('[TravelpayoutsAdapter v2] Error:', e);
      }
    }

    return results.sort((a, b) => a.fare - b.fare);
  }
}

export class DuffelAdapter {
  public static async fetchLiveFlights(
    origin: string,
    destination: string,
    date: string,
    cabin: CabinClass = 'economy',
    adults: number = 1,
    customApiKey?: string
  ): Promise<FlightItinerary[]> {
    const apiKey = customApiKey || process.env.DUFFEL_API_KEY;
    if (!apiKey) return [];

    const originAirport = findAirport(origin);
    const destAirport = findAirport(destination);
    if (!originAirport || !destAirport) return [];

    try {
      const response = await fetch('https://api.duffel.com/air/offer_requests', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Duffel-Version': 'v2',
          'Content-Type': 'application/json',
          'Accept-Encoding': 'gzip',
        },
        body: JSON.stringify({
          data: {
            slices: [{ origin: originAirport.iata, destination: destAirport.iata, departure_date: date }],
            passengers: Array(adults).fill({ type: 'adult' }),
            cabin_class: cabin === 'premium_economy' ? 'premium_economy' : cabin,
          },
        }),
      });

      if (!response.ok) return [];

      const payload = await response.json();
      const offers = payload.data?.offers || [];

      return offers.slice(0, 10).map((offer: any, idx: number) => {
        const slice = offer.slices?.[0];
        const seg = slice?.segments?.[0];
        const airlineName = offer.owner?.name || 'Partner Airline';
        const airlineCode = offer.owner?.iata_code || 'PA';
        const rawFare = parseFloat(offer.total_amount) || 5000;
        const currency = offer.total_currency || 'INR';

        const depTime = seg?.departing_at || `${date}T10:00:00Z`;
        const arrTime = seg?.arriving_at || `${date}T13:00:00Z`;
        const durationMinutes = Math.round((new Date(arrTime).getTime() - new Date(depTime).getTime()) / 60000) || 180;

        const flightSegment: FlightSegment = {
          flightNumber: seg?.marketing_carrier_flight_number ? `${airlineCode}-${seg.marketing_carrier_flight_number}` : `${airlineCode}-${3000 + idx}`,
          airline: airlineName,
          airlineCode,
          airlineLogo: offer.owner?.logo_symbol_url || `https://images.kiwi.com/airlines/64/${airlineCode}.png`,
          origin: originAirport.iata,
          originCity: originAirport.city,
          originAirportName: seg?.origin?.name || originAirport.name,
          destination: destAirport.iata,
          destinationCity: destAirport.city,
          destinationAirportName: seg?.destination?.name || destAirport.name,
          departureTime: depTime,
          arrivalTime: arrTime,
          durationMinutes,
          aircraft: seg?.aircraft?.name || 'Airbus A320neo',
          cabin,
          seatsRemaining: 4,
        };

        return {
          id: `duffel_${offer.id || idx}`,
          flightNumber: flightSegment.flightNumber,
          airline: airlineName,
          airlineCode,
          airlineLogo: flightSegment.airlineLogo,
          origin: originAirport.iata,
          originCity: originAirport.city,
          destination: destAirport.iata,
          destinationCity: destAirport.city,
          departure: depTime,
          arrival: arrTime,
          durationMinutes,
          stops: (slice?.segments?.length || 1) - 1,
          fare: currency === 'INR' ? Math.round(rawFare) : Math.round(rawFare * 85),
          currency: 'INR',
          cabin,
          seatsRemaining: 4,
          segments: [flightSegment],
          bookingDeeplink: `https://www.google.com/travel/flights?q=flights%20from%20${originAirport.iata}%20to%20${destAirport.iata}%20on%20${date}`,
          refundable: true,
          baggageIncluded: true,
          qualityScore: 9.0,
        };
      });
    } catch (e) {
      console.warn('[DuffelAdapter] Error:', e);
      return [];
    }
  }
}

export class RapidApiSkyscannerAdapter {
  public static async fetchLiveFlights(
    origin: string,
    destination: string,
    date: string,
    cabin: CabinClass = 'economy',
    adults: number = 1,
    customApiKey?: string
  ): Promise<FlightItinerary[]> {
    const apiKey = customApiKey || process.env.RAPIDAPI_KEY;
    if (!apiKey) return [];

    const originAirport = findAirport(origin);
    const destAirport = findAirport(destination);
    if (!originAirport || !destAirport) return [];

    try {
      const response = await fetch(
        `https://skyscanner44.p.rapidapi.com/search?adults=${adults}&origin=${originAirport.iata}&destination=${destAirport.iata}&departureDate=${date}&cabinClass=${cabin}&currency=INR`,
        {
          headers: {
            'X-RapidAPI-Key': apiKey,
            'X-RapidAPI-Host': 'skyscanner44.p.rapidapi.com',
          },
        }
      );

      if (!response.ok) return [];

      const data = await response.json();
      const itineraries = data?.itineraries?.results || [];

      return itineraries.slice(0, 10).map((item: any, idx: number) => {
        const leg = item.legs?.[0];
        const carrier = leg?.carriers?.marketing?.[0] || { name: 'Airline', iataCode: '6E' };
        const price = item.pricing_options?.[0]?.price?.amount || 6000;
        const depTime = leg?.departure || `${date}T09:00:00Z`;
        const arrTime = leg?.arrival || `${date}T12:00:00Z`;
        const durationMinutes = leg?.durationInMinutes || 180;

        const seg: FlightSegment = {
          flightNumber: `${carrier.iataCode || '6E'}-${4000 + idx}`,
          airline: carrier.name || 'Airline',
          airlineCode: carrier.iataCode || '6E',
          airlineLogo: carrier.logoUrl || `https://images.kiwi.com/airlines/64/${carrier.iataCode || '6E'}.png`,
          origin: originAirport.iata,
          originCity: originAirport.city,
          originAirportName: originAirport.name,
          destination: destAirport.iata,
          destinationCity: destAirport.city,
          destinationAirportName: destAirport.name,
          departureTime: depTime,
          arrivalTime: arrTime,
          durationMinutes,
          aircraft: 'Airbus A320neo',
          cabin,
          seatsRemaining: 6,
        };

        return {
          id: `rapid_sky_${item.id || idx}`,
          flightNumber: seg.flightNumber,
          airline: carrier.name || 'Airline',
          airlineCode: carrier.iataCode || '6E',
          airlineLogo: seg.airlineLogo,
          origin: originAirport.iata,
          originCity: originAirport.city,
          destination: destAirport.iata,
          destinationCity: destAirport.city,
          departure: depTime,
          arrival: arrTime,
          durationMinutes,
          stops: leg?.stopCount || 0,
          fare: Math.round(price),
          currency: 'INR',
          cabin,
          seatsRemaining: 6,
          segments: [seg],
          bookingDeeplink: item.pricing_options?.[0]?.items?.[0]?.deepLink || `https://www.google.com/travel/flights`,
          refundable: true,
          baggageIncluded: true,
          qualityScore: 8.7,
        };
      });
    } catch (e) {
      console.warn('[RapidApiSkyscannerAdapter] Error:', e);
      return [];
    }
  }
}
