import axios from 'axios';
import { config } from '../config/config';

export interface FlightSearchParams {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate?: string;
  passengers: number;
  cabinClass: string;
}

export interface FlightSearchResult {
  id: string;
  airline: string;
  flightNumber: string;
  departureAirport: string;
  arrivalAirport: string;
  departureTime: string;
  arrivalTime: string;
  duration: number;
  aircraft: string;
  fareClass: string;
  price: number;
  currency: string;
  availableSeats: number;
  baggage: any;
  stops: number;
  segments: FlightSegment[];
}

export interface FlightSegment {
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  duration: number;
  aircraft: string;
  airline: string;
  flightNumber: string;
}

export interface FlightBookingData {
  flightId: string;
  passengers: Passenger[];
  contactInfo: ContactInfo;
}

export interface Passenger {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  passportNumber?: string;
  passportExpiry?: string;
  nationality?: string;
}

export interface ContactInfo {
  email: string;
  phone: string;
  address: string;
}

export class FlightService {
  private baseURL: string;
  private apiKey: string;
  private apiSecret: string;

  constructor() {
    this.baseURL = config.FLIGHT_API_BASE_URL;
    this.apiKey = config.FLIGHT_API_KEY;
    this.apiSecret = config.FLIGHT_API_SECRET;
  }

  async searchFlights(params: FlightSearchParams): Promise<FlightSearchResult[]> {
    try {
      const requestData = {
        origin: params.origin,
        destination: params.destination,
        departureDate: params.departureDate,
        returnDate: params.returnDate,
        passengers: params.passengers,
        cabinClass: params.cabinClass,
      };

      const response = await axios.post(`${this.baseURL}/flight/search`, requestData, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
          'X-API-Secret': this.apiSecret,
        },
      });

      return this.transformFlightSearchResults(response.data);
    } catch (error) {
      console.error('Flight search error:', error);
      throw new Error('Failed to search flights');
    }
  }

  async getFlightDetails(flightId: string): Promise<FlightSearchResult | null> {
    try {
      const response = await axios.get(`${this.baseURL}/flight/${flightId}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'X-API-Secret': this.apiSecret,
        },
      });

      return this.transformFlightDetails(response.data);
    } catch (error) {
      console.error('Flight details error:', error);
      throw new Error('Failed to get flight details');
    }
  }

  async bookFlight(bookingData: FlightBookingData): Promise<any> {
    try {
      const response = await axios.post(`${this.baseURL}/flight/book`, bookingData, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
          'X-API-Secret': this.apiSecret,
        },
      });

      return response.data;
    } catch (error) {
      console.error('Flight booking error:', error);
      throw new Error('Failed to book flight');
    }
  }

  async getBookingStatus(bookingId: string): Promise<any> {
    try {
      const response = await axios.get(`${this.baseURL}/booking/${bookingId}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'X-API-Secret': this.apiSecret,
        },
      });

      return response.data;
    } catch (error) {
      console.error('Booking status error:', error);
      throw new Error('Failed to get booking status');
    }
  }

  async cancelBooking(bookingId: string): Promise<any> {
    try {
      const response = await axios.post(`${this.baseURL}/booking/${bookingId}/cancel`, {}, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'X-API-Secret': this.apiSecret,
        },
      });

      return response.data;
    } catch (error) {
      console.error('Cancel booking error:', error);
      throw new Error('Failed to cancel booking');
    }
  }

  private transformFlightSearchResults(data: any): FlightSearchResult[] {
    // Transform API response to our format
    const flights = data.flights || [];
    
    return flights.map((flight: any) => ({
      id: flight.id || '',
      airline: flight.airline || '',
      flightNumber: flight.flightNumber || '',
      departureAirport: flight.departureAirport || '',
      arrivalAirport: flight.arrivalAirport || '',
      departureTime: flight.departureTime || '',
      arrivalTime: flight.arrivalTime || '',
      duration: flight.duration || 0,
      aircraft: flight.aircraft || '',
      fareClass: flight.fareClass || '',
      price: flight.price || 0,
      currency: flight.currency || 'USD',
      availableSeats: flight.availableSeats || 0,
      baggage: flight.baggage || {},
      stops: flight.stops || 0,
      segments: this.transformSegments(flight.segments || []),
    }));
  }

  private transformFlightDetails(data: any): FlightSearchResult | null {
    if (!data.flight) return null;

    const flight = data.flight;
    return {
      id: flight.id || '',
      airline: flight.airline || '',
      flightNumber: flight.flightNumber || '',
      departureAirport: flight.departureAirport || '',
      arrivalAirport: flight.arrivalAirport || '',
      departureTime: flight.departureTime || '',
      arrivalTime: flight.arrivalTime || '',
      duration: flight.duration || 0,
      aircraft: flight.aircraft || '',
      fareClass: flight.fareClass || '',
      price: flight.price || 0,
      currency: flight.currency || 'USD',
      availableSeats: flight.availableSeats || 0,
      baggage: flight.baggage || {},
      stops: flight.stops || 0,
      segments: this.transformSegments(flight.segments || []),
    };
  }

  private transformSegments(segments: any[]): FlightSegment[] {
    return segments.map((segment: any) => ({
      origin: segment.origin || '',
      destination: segment.destination || '',
      departureTime: segment.departureTime || '',
      arrivalTime: segment.arrivalTime || '',
      duration: segment.duration || 0,
      aircraft: segment.aircraft || '',
      airline: segment.airline || '',
      flightNumber: segment.flightNumber || '',
    }));
  }
}
