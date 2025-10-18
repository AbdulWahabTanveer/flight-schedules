import { describe, it, expect } from '@jest/globals';
import { haversineDistance, formatDate } from '../helpers/utils.js';

describe('Utils', () => {
  describe('haversineDistance', () => {
    it('should calculate distance between two points', () => {
      // New York to Los Angeles coordinates
      const nyLat = 40.7128;
      const nyLon = -74.0060;
      const laLat = 34.0522;
      const laLon = -118.2437;

      const distance = haversineDistance(nyLat, nyLon, laLat, laLon);
      expect(distance).toBeCloseTo(3935.75, 0); // Within 1km accuracy
    });

    it('should return 0 for same coordinates', () => {
      const lat = 40.7128;
      const lon = -74.0060;

      const distance = haversineDistance(lat, lon, lat, lon);
      expect(distance).toBe(0);
    });

    it('should handle negative coordinates', () => {
      // Sydney to Buenos Aires
      const sydLat = -33.8688;
      const sydLon = 151.2093;
      const baLat = -34.6037;
      const baLon = -58.3816;

      const distance = haversineDistance(sydLat, sydLon, baLat, baLon);
      expect(distance).toBeCloseTo(11801, 0); // Within 1km accuracy
    });
  });

  describe('formatDate', () => {
    it('should format date as DD/MM/YYYY', () => {
      const date = new Date(Date.UTC(2025, 11, 25)); // Month is 0-based
      expect(formatDate(date)).toBe('25/12/2025');
    });

    it('should pad single digit day and month with zero', () => {
      const date = new Date(Date.UTC(2025, 0, 5)); // Month is 0-based
      expect(formatDate(date)).toBe('05/01/2025');
    });

    it('should handle last day of month', () => {
      const date = new Date(Date.UTC(2025, 2, 31)); // Month is 0-based
      expect(formatDate(date)).toBe('31/03/2025');
    });

    it('should handle leap year', () => {
      const date = new Date(Date.UTC(2024, 1, 29)); // Month is 0-based
      expect(formatDate(date)).toBe('29/02/2024');
    });
  });
});