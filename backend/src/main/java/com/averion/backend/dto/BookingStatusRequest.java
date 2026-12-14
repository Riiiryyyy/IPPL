package com.averion.backend.dto;

/**
 * Body untuk PUT /api/bookings/{id}/status
 *
 * Contoh JSON:
 * {
 *   "status": "completed"
 * }
 *
 * Status valid: confirmed | reserved | completed | cancelled
 */
public record BookingStatusRequest(String status) {
}