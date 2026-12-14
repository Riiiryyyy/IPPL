package com.averion.backend.repository;

import com.averion.backend.model.Booking;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Integer> {

    /**
     * Semua booking yang belum di-soft-delete, urut terbaru dulu.
     * Menggantikan findAllByOrderByCreatedAtDesc() agar tidak mengembalikan
     * data yang sudah dihapus ke frontend.
     */
    List<Booking> findAllByIsDeletedFalseOrderByCreatedAtDesc();

    /**
     * Cari booking by id, abaikan yang sudah di-soft-delete.
     * Digunakan oleh GET /{id}, PUT /{id}/status, dan DELETE /{id}.
     */
    Optional<Booking> findByIdAndIsDeletedFalse(Integer id);
}