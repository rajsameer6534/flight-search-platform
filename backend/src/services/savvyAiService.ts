import { SavvyAiParsedQuery, CabinClass, TripType } from '../types/flight';
import airportsData from '../data/airports.json';
import { Airport } from '../types/flight';

const airports = airportsData as Airport[];

export class SavvyAiService {
  public static parsePrompt(prompt: string): SavvyAiParsedQuery {
    const text = prompt.toLowerCase();
    
    // 1. Detect trip type
    let tripType: TripType = 'one_way';
    if (text.includes('round trip') || text.includes('return') || text.includes('roundtrip') || text.includes('to and fro')) {
      tripType = 'round_trip';
    } else if (text.includes('multi city') || text.includes('multi-city') || text.includes('legs') || text.includes('then to')) {
      tripType = 'multi_city';
    } else if (text.includes('meet') || text.includes('different cities') || text.includes('friends from') || text.includes('group') || text.includes('multiple origins')) {
      tripType = 'multi_origin';
    }

    // 2. Detect Cabin
    let cabin: CabinClass = 'economy';
    if (text.includes('business')) cabin = 'business';
    else if (text.includes('first class') || text.includes('first')) cabin = 'first';
    else if (text.includes('premium') || text.includes('premium economy')) cabin = 'premium_economy';

    // 3. Detect Adults / Passengers
    let adults = 1;
    const paxMatch = text.match(/(\d+)\s*(people|passengers|pax|adults|friends|persons)/i);
    if (paxMatch) {
      adults = parseInt(paxMatch[1], 10);
    } else if (text.includes('two') || text.includes('2')) {
      adults = 2;
    } else if (text.includes('three') || text.includes('3')) {
      adults = 3;
    } else if (text.includes('four') || text.includes('4')) {
      adults = 4;
    }

    // 4. Detect Budget
    let budgetMax: number | undefined = undefined;
    const budgetMatch = text.match(/(under|below|less than|max|budget)\s*(?:of)?\s*(?:₹|rs\.?|inr|\$)?\s*(\d+(?:,\d+)?)/i);
    if (budgetMatch) {
      budgetMax = parseInt(budgetMatch[2].replace(/,/g, ''), 10);
    }

    // 5. Detect Airports / Cities mentioned
    const foundAirports: Airport[] = [];
    for (const airport of airports) {
      const cityRegex = new RegExp(`\\b${airport.city.toLowerCase()}\\b`, 'i');
      const iataRegex = new RegExp(`\\b${airport.iata.toLowerCase()}\\b`, 'i');
      if (cityRegex.test(text) || iataRegex.test(text)) {
        if (!foundAirports.some(a => a.iata === airport.iata)) {
          foundAirports.push(airport);
        }
      }
    }

    // 6. Detect Dates
    // Default to a date 30 days in future if not specified
    const now = new Date();
    const defaultDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const defaultReturnDate = new Date(now.getTime() + 37 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    
    let date = defaultDate;
    let returnDate = tripType === 'round_trip' ? defaultReturnDate : undefined;

    // Check specific month mentions (e.g. October, November, December)
    const months = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
    for (let m = 0; m < months.length; m++) {
      if (text.includes(months[m])) {
        const year = now.getFullYear();
        const monthNum = String(m + 1).padStart(2, '0');
        date = `${year}-${monthNum}-15`;
        if (tripType === 'round_trip') {
          returnDate = `${year}-${monthNum}-22`;
        }
        break;
      }
    }

    // Assign origins vs destination
    let origins: string[] = [];
    let destination: string | undefined = undefined;

    if (foundAirports.length >= 2) {
      if (tripType === 'multi_origin' || foundAirports.length >= 3) {
        tripType = 'multi_origin';
        // Check if pattern like "from A, B and C to D"
        const toMatch = text.match(/to\s+([a-zA-Z\s]+?)(?:\s+(?:in|on|for|under|next)|$)/i);
        if (toMatch) {
          const destText = toMatch[1].trim().toLowerCase();
          const matchedDest = foundAirports.find(a => destText.includes(a.city.toLowerCase()) || destText.includes(a.iata.toLowerCase()));
          if (matchedDest) {
            destination = matchedDest.city;
            origins = foundAirports.filter(a => a.iata !== matchedDest.iata).map(a => a.city);
          }
        }

        if (!destination) {
          // Last airport is destination, previous are origins
          destination = foundAirports[foundAirports.length - 1].city;
          origins = foundAirports.slice(0, foundAirports.length - 1).map(a => a.city);
        }
      } else {
        // 2 airports: Origin -> Destination
        origins = [foundAirports[0].city];
        destination = foundAirports[1].city;
      }
    } else if (foundAirports.length === 1) {
      destination = foundAirports[0].city;
      origins = ['Ranchi']; // Default demo origin
    } else {
      // Default fallback demo
      origins = ['Ranchi', 'Jharsuguda', 'Bhubaneswar'];
      destination = 'Pune';
      tripType = 'multi_origin';
    }

    const naturalLanguageSummary = tripType === 'multi_origin'
      ? `Comparing multi-origin flights from ${origins.join(', ')} to ${destination} for ${adults} traveler(s) in ${cabin} class.`
      : `${tripType === 'round_trip' ? 'Round-trip' : 'One-way'} flight from ${origins[0] || 'Origin'} to ${destination || 'Destination'} on ${date} (${cabin} class, ${adults} passenger(s)).`;

    return {
      tripType,
      origins,
      destination,
      date,
      returnDate,
      adults,
      cabin,
      budgetMax,
      currency: 'INR',
      naturalLanguageSummary,
      intentConfidence: 0.94,
    };
  }
}
