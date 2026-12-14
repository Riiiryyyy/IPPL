package com.averion.backend.service;

import com.averion.backend.model.CoffeeTable;
import com.averion.backend.repository.CoffeeTableRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.Set;

/**
 * Service khusus untuk operasi meja (CoffeeTable).
 *
 * CatalogService tetap memegang helper findTable() dan updateTableStatus()
 * yang dipakai BookingService / OrderService — tidak disentuh.
 */
@Service
public class TableService {

    private static final Set<String> VALID_STATUSES = Set.of(
            CoffeeTable.AVAILABLE,
            CoffeeTable.OCCUPIED,
            CoffeeTable.RESERVED
    );

    private final CoffeeTableRepository tableRepository;

    public TableService(CoffeeTableRepository tableRepository) {
        this.tableRepository = tableRepository;
    }

    // ------------------------------------------------------------------
    // READ
    // ------------------------------------------------------------------

    public List<CoffeeTable> findAll() {
        return tableRepository.findAllByOrderByIdAsc();
    }

    public Optional<CoffeeTable> findById(Integer id) {
        return tableRepository.findById(id);
    }

    // ------------------------------------------------------------------
    // UPDATE — nama & kapasitas  (BARU)
    // ------------------------------------------------------------------

    /**
     * Perbarui nama dan/atau kapasitas meja.
     * Partial update: field yang dikirim null tidak akan mengubah nilai lama.
     *
     * @param id       id meja
     * @param name     nama baru (opsional, null = tidak diubah)
     * @param capacity kapasitas baru (opsional, null = tidak diubah)
     * @return Optional berisi meja yang diperbarui, empty jika id tidak ditemukan
     * @throws IllegalArgumentException jika nama kosong saat dikirim
     */
    @Transactional
    public Optional<CoffeeTable> update(Integer id, String name, Integer capacity) {
        if (name != null && name.isBlank()) {
            throw new IllegalArgumentException("Nama meja tidak boleh kosong.");
        }
        if (capacity != null && capacity < 1) {
            throw new IllegalArgumentException("Kapasitas minimal 1 orang.");
        }

        return tableRepository.findById(id)
                .map(table -> {
                    if (name != null)     table.setName(name.trim());
                    if (capacity != null) table.setCapacity(capacity);
                    return tableRepository.save(table);
                });
    }

    // ------------------------------------------------------------------
    // UPDATE — status manual
    // ------------------------------------------------------------------

    /**
     * Ubah status meja secara manual (occupied → available, dsb.).
     *
     * @throws IllegalArgumentException jika status tidak dikenali
     */
    @Transactional
    public Optional<CoffeeTable> updateStatus(Integer id, String newStatus) {
        if (newStatus == null || !VALID_STATUSES.contains(newStatus)) {
            throw new IllegalArgumentException(
                    "Status meja tidak valid: \"" + newStatus + "\". " +
                    "Pilihan yang tersedia: " + VALID_STATUSES
            );
        }

        return tableRepository.findById(id)
                .map(table -> {
                    table.updateStatus(newStatus);
                    return tableRepository.save(table);
                });
    }
}