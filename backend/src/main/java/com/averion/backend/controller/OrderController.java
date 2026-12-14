package com.averion.backend.controller;

import com.averion.backend.dto.OrderRequest;
import com.averion.backend.dto.OrderStatusRequest;
import com.averion.backend.model.Order;
import com.averion.backend.service.OrderService;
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
 *   PUT    /api/orders/{id}/kitchen-status   → ubah status dapur  ← BARU
 *   DELETE /api/orders/{id}                  → soft-delete
 */
@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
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
    public ResponseEntity<?> updateStatus(
            @PathVariable Integer id,
            @RequestBody OrderStatusRequest request) {

        try {
            return orderService.updateStatus(id, request.status())
                    .map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    // -----------------------------------------------------------------------
    // PUT /api/orders/{id}/kitchen-status  →  ubah status dapur
    //
    // Body:  { "kitchenStatus": "preparing" }
    //
    // Status valid (alur linier dapur):
    //   queued → preparing → ready → completed
    //
    // Endpoint terpisah dari /status agar logika dapur dan logika kasir
    // tidak tercampur — masing-masing domain punya jalur sendiri.
    // -----------------------------------------------------------------------
    @PutMapping("/{id}/kitchen-status")
    public ResponseEntity<?> updateKitchenStatus(
            @PathVariable Integer id,
            @RequestBody KitchenStatusRequest request) {

        try {
            return orderService.updateKitchenStatus(id, request.kitchenStatus())
                    .map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    // DTO untuk PUT /{id}/kitchen-status
    public record KitchenStatusRequest(String kitchenStatus) {}

    // -----------------------------------------------------------------------
    // DELETE /api/orders/{id}  →  soft-delete
    // -----------------------------------------------------------------------
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> delete(@PathVariable Integer id) {
        boolean deleted = orderService.softDelete(id);
        if (!deleted) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(Map.of("message", "Order #" + id + " berhasil dihapus."));
    }
}