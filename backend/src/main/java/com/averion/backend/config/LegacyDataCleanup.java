package com.averion.backend.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;

/**
 * Merapikan database lama yang dibuat oleh versi aplikasi sebelumnya
 * (kolom dan akun yang sudah tidak dipakai). Pada database baru semua
 * perintah di sini tidak berpengaruh, jadi aman dijalankan setiap start.
 */
@Configuration
public class LegacyDataCleanup {

    @Bean
    @Order(Ordered.HIGHEST_PRECEDENCE)
    CommandLineRunner cleanLegacyData(JdbcTemplate jdbc) {
        return args -> {
            tryRun(jdbc, "ALTER TABLE orders DROP COLUMN kitchen_status");
            tryRun(jdbc, "DELETE FROM users WHERE role_id = 5");
        };
    }

    private static void tryRun(JdbcTemplate jdbc, String sql) {
        try {
            jdbc.execute(sql);
        } catch (Exception ignored) {
            // Kolom atau tabel memang tidak ada: tidak ada yang perlu dirapikan.
        }
    }
}
