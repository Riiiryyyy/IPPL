package com.averion.backend.controller;

import com.averion.backend.model.CoffeeTable;
import com.averion.backend.service.TableService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * REST Controller khusus untuk manajemen meja (CoffeeTable).
 *
 * Base URL: /api/tables
 *
 * Endpoint lengkap:
 *   GET    /api/tables          → daftar semua meja
 *   GET    /api/tables/{id}     → detail satu meja
 *   PUT    /api/tables/{id}     → edit nama & kapasitas   ← BARU
 *   PUT    /api/tables/{id}/status → ubah status manual
 */
@RestController
@RequestMapping("/api/tables")
public class TableController {

    private final TableService tableService;

    public TableController(TableService tableService) {
        this.tableService = tableService;
    }

    // -------------------------------------------------------------------------
    // GET /api/tables
    // -------------------------------------------------------------------------
    @GetMapping
    public List<CoffeeTable> findAll() {
        return tableService.findAll();
    }

    // -------------------------------------------------------------------------
    // GET /api/tables/{id}
    // -------------------------------------------------------------------------
    @GetMapping("/{id}")
    public ResponseEntity<CoffeeTable> findById(@PathVariable Integer id) {
        return tableService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // -------------------------------------------------------------------------
    // PUT /api/tables/{id}  →  edit nama & kapasitas meja
    //
    // Body (semua field opsional — hanya field yang dikirim yang diperbarui):
    //   { "name": "Meja VIP 1", "capacity": 6 }
    //
    // Status TIDAK diubah melalui endpoint ini; gunakan PUT /{id}/status
    // agar dua operasi yang berbeda semantiknya tetap terpisah.
    // -------------------------------------------------------------------------
    @PutMapping("/{id}")
    public ResponseEntity<?> update(
            @PathVariable Integer id,
            @RequestBody TableUpdateRequest request) {

        try {
            return tableService.update(id, request.name(), request.capacity())
                    .map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // DTO untuk PUT /{id}
    // Kedua field nullable → partial update (hanya field non-null yang diubah)
    public record TableUpdateRequest(String name, Integer capacity) {}

    // -------------------------------------------------------------------------
    // PUT /api/tables/{id}/status  →  ubah status meja secara manual
    // -------------------------------------------------------------------------
    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable Integer id,
            @RequestBody TableStatusRequest request) {

        try {
            return tableService.updateStatus(id, request.status())
                    .map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // DTO untuk PUT /{id}/status
    public record TableStatusRequest(String status) {}
}