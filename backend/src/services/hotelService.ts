import axios from 'axios';
import { config } from '../config/config';
import { parseString } from 'xml2js';

export interface HotelSearchParams {
  city: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  rooms: number;
  minPrice?: number;
  maxPrice?: number;
  starRating?: number[];
}

export interface HotelSearchResult {
  id: string;
  name: string;
  address: string;
  city: string;
  country: string;
  starRating: number;
  images: string[];
  amenities: string[];
  rooms: RoomOption[];
}

export interface RoomOption {
  id: string;
  name: string;
  description: string;
  maxOccupancy: number;
  bedType: string;
  roomSize: number;
  images: string[];
  amenities: string[];
  ratePlans: RatePlan[];
}

export interface RatePlan {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  cancellable: boolean;
  refundable: boolean;
  breakfastIncluded: boolean;
  validFrom: string;
  validTo: string;
}

export class HotelService {
  private baseURL: string;
  private apiKey: string;
  private username: string;
  private password: string;

  constructor() {
    this.baseURL = config.HOTEL_API_BASE_URL;
    this.apiKey = config.HOTEL_API_KEY;
    this.username = config.HOTEL_API_USERNAME;
    this.password = config.HOTEL_API_PASSWORD;
  }

  async searchHotels(params: HotelSearchParams): Promise<HotelSearchResult[]> {
    try {
      // Create XML request for hotel search
      const xmlRequest = this.createHotelSearchXML(params);
      
      const response = await axios.post(`${this.baseURL}/hotel/search`, xmlRequest, {
        headers: {
          'Content-Type': 'application/xml',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        auth: {
          username: this.username,
          password: this.password,
        },
      });

      // Parse XML response
      const parsedResponse = await this.parseXMLResponse(response.data);
      
      // Transform to our format
      return this.transformHotelSearchResults(parsedResponse);
    } catch (error) {
      console.error('Hotel search error:', error);
      throw new Error('Failed to search hotels');
    }
  }

  async getHotelDetails(hotelId: string): Promise<HotelSearchResult | null> {
    try {
      const xmlRequest = this.createHotelDetailsXML(hotelId);
      
      const response = await axios.post(`${this.baseURL}/hotel/details`, xmlRequest, {
        headers: {
          'Content-Type': 'application/xml',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        auth: {
          username: this.username,
          password: this.password,
        },
      });

      const parsedResponse = await this.parseXMLResponse(response.data);
      return this.transformHotelDetails(parsedResponse);
    } catch (error) {
      console.error('Hotel details error:', error);
      throw new Error('Failed to get hotel details');
    }
  }

  async bookHotel(bookingData: any): Promise<any> {
    try {
      const xmlRequest = this.createBookingXML(bookingData);
      
      const response = await axios.post(`${this.baseURL}/hotel/book`, xmlRequest, {
        headers: {
          'Content-Type': 'application/xml',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        auth: {
          username: this.username,
          password: this.password,
        },
      });

      const parsedResponse = await this.parseXMLResponse(response.data);
      return parsedResponse;
    } catch (error) {
      console.error('Hotel booking error:', error);
      throw new Error('Failed to book hotel');
    }
  }

  private createHotelSearchXML(params: HotelSearchParams): string {
    return `<?xml version="1.0" encoding="UTF-8"?>
<HotelSearchRequest>
  <SearchCriteria>
    <City>${params.city}</City>
    <CheckInDate>${params.checkIn}</CheckInDate>
    <CheckOutDate>${params.checkOut}</CheckOutDate>
    <Guests>${params.guests}</Guests>
    <Rooms>${params.rooms}</Rooms>
    ${params.minPrice ? `<MinPrice>${params.minPrice}</MinPrice>` : ''}
    ${params.maxPrice ? `<MaxPrice>${params.maxPrice}</MaxPrice>` : ''}
    ${params.starRating ? `<StarRating>${params.starRating.join(',')}</StarRating>` : ''}
  </SearchCriteria>
</HotelSearchRequest>`;
  }

  private createHotelDetailsXML(hotelId: string): string {
    return `<?xml version="1.0" encoding="UTF-8"?>
<HotelDetailsRequest>
  <HotelId>${hotelId}</HotelId>
</HotelDetailsRequest>`;
  }

  private createBookingXML(bookingData: any): string {
    return `<?xml version="1.0" encoding="UTF-8"?>
<HotelBookingRequest>
  <HotelId>${bookingData.hotelId}</HotelId>
  <RoomId>${bookingData.roomId}</RoomId>
  <RatePlanId>${bookingData.ratePlanId}</RatePlanId>
  <CheckInDate>${bookingData.checkIn}</CheckInDate>
  <CheckOutDate>${bookingData.checkOut}</CheckOutDate>
  <Guests>${bookingData.guests}</Guests>
  <GuestDetails>
    ${bookingData.guestDetails.map((guest: any) => `
      <Guest>
        <FirstName>${guest.firstName}</FirstName>
        <LastName>${guest.lastName}</LastName>
        <Email>${guest.email}</Email>
        <Phone>${guest.phone}</Phone>
      </Guest>
    `).join('')}
  </GuestDetails>
</HotelBookingRequest>`;
  }

  private async parseXMLResponse(xmlData: string): Promise<any> {
    return new Promise((resolve, reject) => {
      parseString(xmlData, (err, result) => {
        if (err) {
          reject(err);
        } else {
          resolve(result);
        }
      });
    });
  }

  private transformHotelSearchResults(data: any): HotelSearchResult[] {
    // Transform XML response to our format
    // This is a simplified transformation - adjust based on actual API response
    const hotels = data.HotelSearchResponse?.Hotels?.Hotel || [];
    
    return hotels.map((hotel: any) => ({
      id: hotel.Id?.[0] || '',
      name: hotel.Name?.[0] || '',
      address: hotel.Address?.[0] || '',
      city: hotel.City?.[0] || '',
      country: hotel.Country?.[0] || '',
      starRating: parseInt(hotel.StarRating?.[0] || '0'),
      images: hotel.Images?.Image || [],
      amenities: hotel.Amenities?.Amenity || [],
      rooms: this.transformRooms(hotel.Rooms?.Room || []),
    }));
  }

  private transformHotelDetails(data: any): HotelSearchResult | null {
    const hotel = data.HotelDetailsResponse?.Hotel?.[0];
    if (!hotel) return null;

    return {
      id: hotel.Id?.[0] || '',
      name: hotel.Name?.[0] || '',
      address: hotel.Address?.[0] || '',
      city: hotel.City?.[0] || '',
      country: hotel.Country?.[0] || '',
      starRating: parseInt(hotel.StarRating?.[0] || '0'),
      images: hotel.Images?.Image || [],
      amenities: hotel.Amenities?.Amenity || [],
      rooms: this.transformRooms(hotel.Rooms?.Room || []),
    };
  }

  private transformRooms(rooms: any[]): RoomOption[] {
    return rooms.map((room: any) => ({
      id: room.Id?.[0] || '',
      name: room.Name?.[0] || '',
      description: room.Description?.[0] || '',
      maxOccupancy: parseInt(room.MaxOccupancy?.[0] || '1'),
      bedType: room.BedType?.[0] || '',
      roomSize: parseInt(room.RoomSize?.[0] || '0'),
      images: room.Images?.Image || [],
      amenities: room.Amenities?.Amenity || [],
      ratePlans: this.transformRatePlans(room.RatePlans?.RatePlan || []),
    }));
  }

  private transformRatePlans(ratePlans: any[]): RatePlan[] {
    return ratePlans.map((ratePlan: any) => ({
      id: ratePlan.Id?.[0] || '',
      name: ratePlan.Name?.[0] || '',
      description: ratePlan.Description?.[0] || '',
      price: parseFloat(ratePlan.Price?.[0] || '0'),
      currency: ratePlan.Currency?.[0] || 'USD',
      cancellable: ratePlan.Cancellable?.[0] === 'true',
      refundable: ratePlan.Refundable?.[0] === 'true',
      breakfastIncluded: ratePlan.BreakfastIncluded?.[0] === 'true',
      validFrom: ratePlan.ValidFrom?.[0] || '',
      validTo: ratePlan.ValidTo?.[0] || '',
    }));
  }
}
