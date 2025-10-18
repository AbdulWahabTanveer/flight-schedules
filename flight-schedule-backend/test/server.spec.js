import { jest, describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import request from 'supertest';

// Set test environment
process.env.NODE_ENV = 'test';

jest.mock('../service/flightService.js', () => ({
  optimizeFlights: jest.fn()
}));

describe('Flight Optimizer API', () => {
  let app;
  let optimizeFlights;

  beforeEach(async () => {
    const flightService = await import('../service/flightService.js');
    optimizeFlights = flightService.optimizeFlights;
    
    const serverModule = await import('../server.js');
    app = serverModule.default;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /', () => {
    it('should return a welcome message', async () => {
      const response = await request(app).get('/api/health');
      expect(response.status).toBe(200);
      expect(response.text).toBe('Flight Optimizer API is running ✈️');
    });
  });

  describe('GET /api/flight-optimizer', () => {
    it('should return 400 if "from" parameter is missing', async () => {
      const response = await request(app).get('/api/flight-optimizer?to=NYC');
      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'Missing required parameters: from, to' });
    });

    it('should return 400 if "to" parameter is missing', async () => {
      const response = await request(app).get('/api/flight-optimizer?from=LAX');
      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'Missing required parameters: from, to' });
    });

    it('should return 400 if both parameters are missing', async () => {
      const response = await request(app).get('/api/flight-optimizer');
      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'Missing required parameters: from, to' });
    });

    it('should return optimized flights for a single destination', async () => {
      const mockResult = { flights: ['Flight 1'] };
      optimizeFlights.mockResolvedValue(mockResult);

      const response = await request(app).get('/api/flight-optimizer?from=LAX&to=NYC');
      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockResult);
      expect(optimizeFlights).toHaveBeenCalledWith('LAX', ['NYC']);
    });

    it('should handle multiple destinations as a comma-separated string', async () => {
      const mockResult = { flights: ['Flight 1', 'Flight 2'] };
      optimizeFlights.mockResolvedValue(mockResult);

      const response = await request(app).get('/api/flight-optimizer?from=LAX&to=NYC,SFO');
      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockResult);
      expect(optimizeFlights).toHaveBeenCalledWith('LAX', ['NYC', 'SFO']);
    });

    it('should return 500 if optimizeFlights throws an error', async () => {
      const mockError = new Error('API failure');
      optimizeFlights.mockRejectedValue(mockError);

      const response = await request(app).get('/api/flight-optimizer?from=LAX&to=NYC');
      expect(response.status).toBe(500);
      expect(response.body).toEqual({ error: 'Server error', details: 'API failure' });
      expect(optimizeFlights).toHaveBeenCalledWith('LAX', ['NYC']);
    });

    it('should handle empty string for "to" parameter', async () => {
      const response = await request(app).get('/api/flight-optimizer?from=LAX&to=');
      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'Missing required parameters: from, to' });
    });

    it('should handle empty string for "from" parameter', async () => {
      const response = await request(app).get('/api/flight-optimizer?from=&to=NYC');
      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'Missing required parameters: from, to' });
    });

    it('should handle whitespace in airport codes', async () => {
      const mockResult = { flights: ['Flight 1'] };
      optimizeFlights.mockResolvedValue(mockResult);

      const response = await request(app).get('/api/flight-optimizer?from=%20LAX%20&to=%20NYC%20');
      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockResult);
      expect(optimizeFlights).toHaveBeenCalledWith('LAX', ['NYC']);
    });

    it('should handle duplicate destinations', async () => {
      const mockResult = { flights: ['Flight 1'] };
      optimizeFlights.mockResolvedValue(mockResult);

      const response = await request(app).get('/api/flight-optimizer?from=LAX&to=NYC,NYC');
      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockResult);
      expect(optimizeFlights).toHaveBeenCalledWith('LAX', ['NYC']);
    });

    it('should trim empty entries from destinations', async () => {
      const mockResult = { flights: ['Flight 1', 'Flight 2'] };
      optimizeFlights.mockResolvedValue(mockResult);

      const response = await request(app).get('/api/flight-optimizer?from=LAX&to=NYC,,SFO,');
      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockResult);
      expect(optimizeFlights).toHaveBeenCalledWith('LAX', ['NYC', 'SFO']);
    });
  });

  describe('Error handling', () => {
    it('should handle malformed URLs', async () => {
      const response = await request(app).get('/api/flight-optimizer?from=LAX&to=%');
      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'Invalid request' });
    });

    it('should handle network timeouts', async () => {
      const mockError = new Error('Network timeout');
      optimizeFlights.mockRejectedValue(mockError);

      const response = await request(app).get('/api/flight-optimizer?from=LAX&to=NYC');
      expect(response.status).toBe(500);
      expect(response.body).toEqual({ error: 'Server error', details: 'Network timeout' });
    });
  });
});