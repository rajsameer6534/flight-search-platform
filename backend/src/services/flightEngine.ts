import { Airport, Airline, FlightItinerary, FlightSegment, CabinClass } from '../types/flight';
import airportsData from '../data/airports.json';
import airlinesData from '../data/airlines.json';

const airports: Airport[] = airportsData as Airport[];
const airlines: Airline[] = airlinesData as Airline[];

export function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function findAirport(query: string): Airport | undefined {
  if (!query) return undefined;
  const clean = query.trim().toUpperCase();
  const byIata = airports.find((a) => a.iata.toUpperCase() === clean);
  if (byIata) return byIata;

  const byCity = airports.find((a) => a.city.toLowerCase() === query.trim().toLowerCase());
  if (byCity) return byCity;

  return airports.find(
    (a) =>
      a.city.toLowerCase().includes(query.trim().toLowerCase()) ||
      a.name.toLowerCase().includes(query.trim().toLowerCase())
  );
}

interface HubDefinition {
  iata: string;
  name: string;
  city: string;
}

const INDIAN_HUBS: HubDefinition[] = [
  { iata: 'DEL', name: 'Indira Gandhi International Airport', city: 'New Delhi' },
  { iata: 'BOM', name: 'Chhatrapati Shivaji Maharaj International Airport', city: 'Mumbai' },
  { iata: 'BLR', name: 'Kempegowda International Airport', city: 'Bengaluru' },
  { iata: 'HYD', name: 'Rajiv Gandhi International Airport', city: 'Hyderabad' },
  { iata: 'CCU', name: 'Netaji Subhash Chandra Bose International Airport', city: 'Kolkata' },
];

export class FlightEngine {
  public static generateFlights(
    originQuery: string,
    destQuery: string,
    dateStr: string,
    cabin: CabinClass = 'economy',
    adults: number = 1
  ): FlightItinerary[] {
    const origin = findAirport(originQuery);
    const destination = findAirport(destQuery);

    if (!origin || !destination || origin.iata === destination.iata) {
      return [];
    }

    const flightDate = new Date(dateStr || Date.now());
    const dayOfWeek = flightDate.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 5 || dayOfWeek === 6;
    const weekendMultiplier = isWeekend ? 1.06 : 1.0;

    const daysUntilFlight = Math.max(1, Math.round((flightDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
    const advanceMultiplier = daysUntilFlight < 3 ? 1.28 : daysUntilFlight < 7 ? 1.14 : daysUntilFlight > 40 ? 0.94 : 1.0;

    const cabinMultiplier =
      cabin === 'premium_economy' ? 1.5 :
      cabin === 'business' ? 2.4 :
      cabin === 'first' ? 4.0 : 1.0;

    const distanceKm = calculateDistanceKm(origin.lat, origin.lng, destination.lat, destination.lng);
    const isDomestic = origin.countryCode === 'IN' && destination.countryCode === 'IN';

    const directFlightSpeedKmH = 750;
    const directDurationMin = Math.max(55, Math.round((distanceKm / directFlightSpeedKmH) * 60 + 35));

    const domesticCarriers = [
      { code: '6E', name: 'IndiGo', isLCC: true, baseMult: 0.95 },
      { code: 'IX', name: 'Air India Express', isLCC: true, baseMult: 0.92 },
      { code: 'SG', name: 'SpiceJet', isLCC: true, baseMult: 0.90 },
      { code: 'QP', name: 'Akasa Air', isLCC: true, baseMult: 0.93 },
      { code: 'AI', name: 'Air India', isLCC: false, baseMult: 1.08 },
      { code: 'UK', name: 'Vistara', isLCC: false, baseMult: 1.12 },
    ];

    const itineraries: FlightItinerary[] = [];

    // Base fare formula calibrated to Indian / International real-world pricing
    const baseDirectFare = isDomestic ? 2700 + distanceKm * 3.4 : 6500 + distanceKm * 5.0;

    // 1. Direct Non-Stop Flight Departures (Morning, Afternoon, Evening, Night)
    const directSchedules = [
      { depH: 5, depM: 45, priceFactor: 0.94, flightNum: 102 },
      { depH: 8, depM: 30, priceFactor: 1.05, flightNum: 245 },
      { depH: 11, depM: 15, priceFactor: 1.0, flightNum: 412 },
      { depH: 14, depM: 50, priceFactor: 0.98, flightNum: 588 },
      { depH: 17, depM: 40, priceFactor: 1.12, flightNum: 624 },
      { depH: 20, depM: 50, priceFactor: 1.08, flightNum: 728 },
      { depH: 22, depM: 30, priceFactor: 0.92, flightNum: 915 },
    ];

    directSchedules.forEach((sched, idx) => {
      const carrier = domesticCarriers[idx % domesticCarriers.length];
      const depDate = new Date(flightDate);
      depDate.setHours(sched.depH, sched.depM, 0, 0);

      const arrDate = new Date(depDate.getTime() + directDurationMin * 60000);

      const calculatedFare = Math.round(
        baseDirectFare *
        carrier.baseMult *
        sched.priceFactor *
        weekendMultiplier *
        advanceMultiplier *
        cabinMultiplier *
        adults
      );

      const flightNum = `${carrier.code}-${sched.flightNum + ((idx * 13) % 70)}`;
      const aircraft = distanceKm > 2500 ? (carrier.isLCC ? 'Airbus A321neo' : 'Boeing 787-8') : 'Airbus A320neo';

      const seg: FlightSegment = {
        flightNumber: flightNum,
        airline: carrier.name,
        airlineCode: carrier.code,
        airlineLogo: `https://images.kiwi.com/airlines/64/${carrier.code}.png`,
        origin: origin.iata,
        originCity: origin.city,
        originAirportName: `${origin.name} (T1)`,
        destination: destination.iata,
        destinationCity: destination.city,
        destinationAirportName: `${destination.name} (T1)`,
        departureTime: depDate.toISOString(),
        arrivalTime: arrDate.toISOString(),
        durationMinutes: directDurationMin,
        aircraft,
        cabin,
        seatsRemaining: 4 + (idx % 6),
      };

      itineraries.push({
        id: `itin_dir_${origin.iata}_${destination.iata}_${carrier.code}_${idx}`,
        flightNumber: flightNum,
        airline: carrier.name,
        airlineCode: carrier.code,
        airlineLogo: seg.airlineLogo,
        origin: origin.iata,
        originCity: origin.city,
        destination: destination.iata,
        destinationCity: destination.city,
        departure: depDate.toISOString(),
        arrival: arrDate.toISOString(),
        durationMinutes: directDurationMin,
        stops: 0,
        fare: calculatedFare,
        currency: 'INR',
        cabin,
        seatsRemaining: seg.seatsRemaining,
        segments: [seg],
        bookingDeeplink: `https://www.google.com/travel/flights?q=Flights%20to%20${destination.iata}%20from%20${origin.iata}%20on%20${dateStr}%20${carrier.name}`,
        refundable: !carrier.isLCC || cabin !== 'economy',
        baggageIncluded: true,
        emissionsKg: Math.round(directDurationMin * 1.1),
        qualityScore: Number((8.8 + (carrier.isLCC ? 0.2 : 0.8)).toFixed(1)),
      });
    });

    // 2. 1-Stop Connecting Flights via Major Logical Hubs (DEL, BOM, BLR, HYD, CCU)
    const validHubs = INDIAN_HUBS.filter(
      (h) => h.iata !== origin.iata && h.iata !== destination.iata
    );

    const connectingTimes = [
      { depH: 6, depM: 20, layoverMin: 85, priceFactor: 0.92 },
      { depH: 9, depM: 15, layoverMin: 110, priceFactor: 0.98 },
      { depH: 11, depM: 40, layoverMin: 95, priceFactor: 0.95 },
      { depH: 15, depM: 30, layoverMin: 130, priceFactor: 1.04 },
      { depH: 19, depM: 45, layoverMin: 180, priceFactor: 0.89 },
      { depH: 21, depM: 35, layoverMin: 300, priceFactor: 0.88 }, // Overnight via DEL/BLR
    ];

    connectingTimes.forEach((conn, cIdx) => {
      const hub = validHubs[cIdx % validHubs.length];
      const carrier1 = domesticCarriers[cIdx % domesticCarriers.length];
      const carrier2 = (cIdx === 4 || cIdx === 5) ? domesticCarriers[(cIdx + 2) % domesticCarriers.length] : carrier1;

      const leg1Dist = calculateDistanceKm(origin.lat, origin.lng, 20.0, 78.0); // approx
      const leg1Duration = Math.max(60, Math.round(directDurationMin * 0.48));
      const leg2Duration = Math.max(60, Math.round(directDurationMin * 0.52));
      const totalDuration = leg1Duration + conn.layoverMin + leg2Duration;

      const depDate = new Date(flightDate);
      depDate.setHours(conn.depH, conn.depM, 0, 0);

      const leg1ArrDate = new Date(depDate.getTime() + leg1Duration * 60000);
      const leg2DepDate = new Date(leg1ArrDate.getTime() + conn.layoverMin * 60000);
      const finalArrDate = new Date(leg2DepDate.getTime() + leg2Duration * 60000);

      const flightNum1 = `${carrier1.code}-${1000 + cIdx * 19}`;
      const flightNum2 = `${carrier2.code}-${2000 + cIdx * 23}`;
      const combinedFlightNum = carrier1.code === carrier2.code ? `${flightNum1} / ${flightNum2}` : `${flightNum1} + ${flightNum2}`;
      const combinedAirlineName = carrier1.code === carrier2.code ? carrier1.name : `${carrier1.name} & ${carrier2.name}`;

      const connectingFare = Math.round(
        (baseDirectFare * 0.94) *
        carrier1.baseMult *
        conn.priceFactor *
        weekendMultiplier *
        advanceMultiplier *
        cabinMultiplier *
        adults
      );

      const seg1: FlightSegment = {
        flightNumber: flightNum1,
        airline: carrier1.name,
        airlineCode: carrier1.code,
        airlineLogo: `https://images.kiwi.com/airlines/64/${carrier1.code}.png`,
        origin: origin.iata,
        originCity: origin.city,
        originAirportName: `${origin.name} (T1)`,
        destination: hub.iata,
        destinationCity: hub.city,
        destinationAirportName: `${hub.name} (T1)`,
        departureTime: depDate.toISOString(),
        arrivalTime: leg1ArrDate.toISOString(),
        durationMinutes: leg1Duration,
        aircraft: 'Airbus A320neo',
        cabin,
        seatsRemaining: 5,
        layoverAfterMinutes: conn.layoverMin,
      };

      const seg2: FlightSegment = {
        flightNumber: flightNum2,
        airline: carrier2.name,
        airlineCode: carrier2.code,
        airlineLogo: `https://images.kiwi.com/airlines/64/${carrier2.code}.png`,
        origin: hub.iata,
        originCity: hub.city,
        originAirportName: `${hub.name} (T1)`,
        destination: destination.iata,
        destinationCity: destination.city,
        destinationAirportName: `${destination.name} (T1)`,
        departureTime: leg2DepDate.toISOString(),
        arrivalTime: finalArrDate.toISOString(),
        durationMinutes: leg2Duration,
        aircraft: 'Airbus A320neo / Boeing 737',
        cabin,
        seatsRemaining: 6,
      };

      itineraries.push({
        id: `itin_conn_${origin.iata}_${hub.iata}_${destination.iata}_${cIdx}`,
        flightNumber: combinedFlightNum,
        airline: combinedAirlineName,
        airlineCode: carrier1.code,
        airlineLogo: seg1.airlineLogo,
        origin: origin.iata,
        originCity: origin.city,
        destination: destination.iata,
        destinationCity: destination.city,
        departure: depDate.toISOString(),
        arrival: finalArrDate.toISOString(),
        durationMinutes: totalDuration,
        stops: 1,
        fare: connectingFare,
        currency: 'INR',
        cabin,
        seatsRemaining: 5,
        segments: [seg1, seg2],
        bookingDeeplink: `https://www.google.com/travel/flights?q=Flights%20to%20${destination.iata}%20from%20${origin.iata}%20on%20${dateStr}%20via%20${hub.iata}`,
        refundable: !carrier1.isLCC || cabin !== 'economy',
        baggageIncluded: true,
        emissionsKg: Math.round(totalDuration * 1.15),
        qualityScore: Number((7.8 + (conn.layoverMin < 120 ? 0.6 : 0)).toFixed(1)),
      });
    });

    return itineraries.sort((a, b) => a.fare - b.fare);
  }
}
