package com.averion.backend.controller;

import com.averion.backend.dto.OrderRequest;
import com.averion.backend.dto.OrderStatusRequest;
import com.averion.backend.model.Order;
import com.averion.backend.service.OrderService;
import com.averion.backend.util.Messages;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * REST Controller untuk Order.
 *
 * Endpoint lengkap:
 *   GET    /api/orders                       → semua order aktif
 *   GET    /api/orders/{id}                  → detail satu order
 *   POST   /api/orders                       → buat order baru
 *   PUT    /api/orders/{id}/status           → ubah status order umum
 *   DELETE /api/orders/{id}                  → soft-delete
 */
@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;
    private final Messages messages;

    public OrderController(OrderService orderService, Messages messages) {
        this.orderService = orderService;
        this.messages = messages;
    }

    @GetMapping
    public List<Order> findAll() {
        return orderService.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Order> findById(@PathVariable Integer id) {
        return orderService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Order create(@RequestBody OrderRequest request) {
        return orderService.create(request);
    }

    // -----------------------------------------------------------------------
    // PUT /api/orders/{id}/status  →  status order umum (completed/pending/cancelled)
    // -----------------------------------------------------------------------
    @PutMapping("/{id}/status")
    public ResponseEntity<Order> updateStatus(
            @PathVariable Integer id,
            @RequestBody OrderStatusRequest request) {

        return orderService.updateStatus(id, request.status())
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // -----------------------------------------------------------------------
    // DELETE /api/orders/{id}  →  soft-delete
    // -----------------------------------------------------------------------
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> delete(@PathVariable Integer id) {
        boolean deleted = orderService.softDelete(id);
        if (!deleted) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(Map.of("message", messages.get("order.deleted", String.valueOf(id))));
    }
}