package com.averion.backend.controller;

import com.averion.backend.util.Messages;
import com.averion.backend.dto.BookingRequest;
import com.averion.backend.dto.BookingStatusRequest;
import com.averion.backend.model.Booking;
import com.averion.backend.service.BookingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * REST Controller untuk semua endpoint terkait Booking.
 * Dipindahkan dari OrderController agar tanggung-jawab tiap controller jelas (SRP).
 *
 * Base URL: /api/bookings
 */
@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;
    private final Messages messages;

    public BookingController(BookingService bookingService, Messages messages) {
        this.bookingService = bookingService;
        this.messages = messages;
    }

    // -------------------------------------------------------------------------
    // GET /api/bookings  →  daftar semua booking (terbaru dulu)
    // -------------------------------------------------------------------------
    @GetMapping
    public List<Booking> findAll() {
        return bookingService.findAll();
    }

    // -------------------------------------------------------------------------
    // GET /api/bookings/{id}  →  detail satu booking
    // -------------------------------------------------------------------------
    @GetMapping("/{id}")
    public ResponseEntity<Booking> findById(@PathVariable Integer id) {
        return bookingService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // -------------------------------------------------------------------------
    // POST /api/bookings  →  buat booking baru
    // -------------------------------------------------------------------------
    @PostMapping
    public Booking create(@RequestBody BookingRequest request) {
        return bookingService.create(request);
    }

    // -------------------------------------------------------------------------
    // PUT /api/bookings/{id}/status  →  ubah status booking
    //
    // Body contoh:  { "status": "completed" }
    // Status valid: confirmed | reserved | completed | cancelled
    // -------------------------------------------------------------------------
    @PutMapping("/{id}/status")
    public ResponseEntity<Booking> updateStatus(
            @PathVariable Integer id,
            @RequestBody BookingStatusRequest request) {

        return bookingService.updateStatus(id, request.status())
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // -------------------------------------------------------------------------
    // DELETE /api/bookings/{id}  →  soft-delete booking
    //
    // Alasan soft-delete:
    //   • Data booking memiliki nilai historis (laporan, analitik).
    //   • Relasi ke BookingItem, meja, dll. lebih aman tidak dihapus fisik.
    //   • Status "cancelled" sudah tersedia di model, sehingga soft-delete
    //     cukup dengan menandai isDeleted = true TANPA menghapus baris DB.
    // -------------------------------------------------------------------------
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> delete(@PathVariable Integer id) {
        boolean deleted = bookingService.softDelete(id);
        if (!deleted) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(Map.of("message", messages.get("booking.deleted", String.valueOf(id))));
    }
}