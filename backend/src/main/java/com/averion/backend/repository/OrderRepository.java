package com.averion.backend.repository;

import com.averion.backend.model.Order;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Integer> {

    /**
     * Semua order yang belum di-soft-delete, urut terbaru dulu.
     * Menggantikan findAllByOrderByCreatedAtDesc() agar tidak mengembalikan
     * data yang sudah dihapus ke frontend.
     */
    List<Order> findAllByIsDeletedFalseOrderByCreatedAtDesc();

    /**
     * Cari order by id, abaikan yang sudah di-soft-delete.
     * Digunakan oleh GET /{id}, PUT /{id}/status, dan DELETE /{id}.
     */
    Optional<Order> findByIdAndIsDeletedFalse(Integer id);
}