import { jest, describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import axios from 'axios';
import { optimizeFlights } from '../service/flightService.js';

jest.mock('axios');
jest.mock('../helpers/utils.js', () => ({
  haversineDistance: jest.fn().mockReturnValue(1000),
  formatDate: jest.fn().mockReturnValue('01/01/2025')
}));

describe('Flight Service', () => {
  beforeEach(() => {
    process.env.KIWI_API_URL = 'https://api.example.com';
    process.env.KIWI_API_KEY = 'test-key';
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('optimizeFlights', () => {
    it('should return optimized flight results', async () => {
      // Mock location query responses
      axios.get.mockImplementation((url) => {
        if (url.includes('/locations/query')) {
          return Promise.resolve({
            data: {
              locations: [{
                code: url.includes('LAX') ? 'LAX' : 'NYC',
                location: { lat: '34.0522', lon: '-118.2437' }
              }]
            }
          });
        }
        // Mock flight search response
        return Promise.resolve({
          data: {
            data: [{
              cityFrom: 'Los Angeles',
              cityTo: 'New York',
              price: 300,
              distance: 1000
            }]
          }
        });
      });

      const result = await optimizeFlights('LAX', ['NYC']);
      
      expect(result).toEqual({
        bestDestination: 'New York',
        pricePerKm: '$0.30/km',
        bestFare: 300,
        cityFrom: 'Los Angeles',
        distance: 1000,
        results: [{
          cityFrom: 'Los Angeles',
          cityTo: 'New York',
          price: 300,
          distance: 1000,
          pricePerKm: 0.3
        }]
      });
    });

    it('should handle invalid departure city', async () => {
      axios.get.mockImplementation((url) => {
        if (url.includes('/locations/query')) {
          return Promise.resolve({ data: { locations: [] } });
        }
        return Promise.reject(new Error('Should not be called'));
      });

      const result = await optimizeFlights('INVALID', ['NYC']);
      expect(result).toEqual({ message: 'Invalid departure city' });
    });

    it('should handle invalid destination city', async () => {
      let requestCount = 0;
      axios.get.mockImplementation((url) => {
        if (url.includes('/locations/query')) {
          requestCount++;
          return Promise.resolve({
            data: {
              locations: requestCount === 1 ? [{
                code: 'LAX',
                location: { lat: '34.0522', lon: '-118.2437' }
              }] : []
            }
          });
        }
        return Promise.reject(new Error('Should not be called'));
      });

      const result = await optimizeFlights('LAX', ['INVALID']);
      expect(result).toEqual({ message: 'No flights found.' });
    });

    it('should handle no available flights', async () => {
      axios.get.mockImplementation((url) => {
        if (url.includes('/locations/query')) {
          return Promise.resolve({
            data: {
              locations: [{
                code: url.includes('LAX') ? 'LAX' : 'NYC',
                location: { lat: '34.0522', lon: '-118.2437' }
              }]
            }
          });
        }
        return Promise.resolve({ data: { data: [] } });
      });

      const result = await optimizeFlights('LAX', ['NYC']);
      expect(result).toEqual({ message: 'No flights found.' });
    });

    it('should handle API errors', async () => {
      axios.get.mockRejectedValue(new Error('API Error'));
      
      await expect(optimizeFlights('LAX', ['NYC'])).rejects.toThrow('API Error');
    });

    it('should handle multiple destinations and pick the best price per km', async () => {
      axios.get.mockImplementation((url) => {
        if (url.includes('/locations/query')) {
          return Promise.resolve({
            data: {
              locations: [{
                code: 'CITY',
                location: { lat: '0', lon: '0' }
              }]
            }
          });
        }
        if (url.includes('/v2/search')) {
          const cityTo = url.includes('NYC') ? 'New York' : 'San Francisco';
          const price = url.includes('NYC') ? 300 : 200;
          return Promise.resolve({
            data: {
              data: [{
                cityFrom: 'Los Angeles',
                cityTo,
                price,
                distance: 1000
              }]
            }
          });
        }
      });

      const result = await optimizeFlights('LAX', ['NYC', 'SFO']);
      expect(result.bestDestination).toBe('San Francisco');
      expect(result.bestFare).toBe(200);
      expect(result.results).toHaveLength(2);
    });
  });
});