package com.averion.backend.dto;

/**
 * Body untuk PUT /api/orders/{id}/status
 *
 * Contoh JSON:
 * {
 *   "status": "cancelled"
 * }
 *
 * Status valid: completed | pending | cancelled
 */
public record OrderStatusRequest(String status) {
}