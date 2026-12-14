package com.averion.backend.service;

import com.averion.backend.dto.OrderRequest;
import com.averion.backend.model.*;
import com.averion.backend.repository.OrderRepository;
import com.averion.backend.util.Json;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
public class OrderService {

    private static final Set<String> VALID_STATUSES = Set.of(
            "completed", "pending", "cancelled"
    );

    /**
     * Alur status dapur — urutan ini penting untuk validasi transisi.
     * Dapur hanya boleh maju ke depan, tidak mundur.
     *   queued → preparing → ready → completed
     */
    private static final List<String> KITCHEN_FLOW = List.of(
            Order.KITCHEN_QUEUED,
            Order.KITCHEN_PREPARING,
            Order.KITCHEN_READY,
            Order.KITCHEN_COMPLETED
    );

    private final OrderRepository orderRepository;
    private final CatalogService catalogService;

    public OrderService(OrderRepository orderRepository, CatalogService catalogService) {
        this.orderRepository = orderRepository;
        this.catalogService = catalogService;
    }

    // ------------------------------------------------------------------
    // READ
    // ------------------------------------------------------------------

    public List<Order> findAll() {
        return orderRepository.findAllByIsDeletedFalseOrderByCreatedAtDesc();
    }

    public Optional<Order> findById(Integer id) {
        return orderRepository.findByIdAndIsDeletedFalse(id);
    }

    // ------------------------------------------------------------------
    // CREATE
    // ------------------------------------------------------------------

    @Transactional
    public Order create(OrderRequest request) {
        if (request.items() == null || request.items().isEmpty()) {
            throw new IllegalArgumentException("Order tidak punya item.");
        }

        Order order = new Order();
        order.setOrderCode(generateOrderCode());
        order.setOrderType(request.orderType() == null ? Order.TYPE_DINE_IN : request.orderType());
        order.setPaymentMethod(request.paymentMethod());
        order.setPaymentStatus("paid");
        order.setStatus("completed");
        order.setKitchenStatus(Order.KITCHEN_QUEUED); // semua order baru masuk antrean dapur

        if (Order.TYPE_DINE_IN.equals(order.getOrderType())) {
            if (request.tableId() == null) {
                throw new IllegalArgumentException("Pilih meja untuk dine-in.");
            }
            CoffeeTable table = catalogService.findTable(request.tableId());
            order.setTable(table);
            catalogService.updateTableStatus(table, CoffeeTable.OCCUPIED);
        }

        for (OrderRequest.ItemRequest itemReq : request.items()) {
            Product product = catalogService.findProduct(itemReq.productId());
            double priceModifier = itemReq.size() != null
                    ? itemReq.size().path("price_modifier").asDouble(0) : 0;
            double unitPrice = product.getPrice() + priceModifier;

            OrderItem item = new OrderItem();
            item.setOrder(order);
            item.setProductId(product.getId());
            item.setProductName(product.getName());
            item.setProductImage(product.getImage());
            item.setPrice(unitPrice);
            item.setQuantity(Math.max(1, itemReq.quantity()));
            item.setSizeJson(Json.stringify(itemReq.size()));
            item.setSugarLevelJson(Json.stringify(itemReq.sugarLevel()));
            item.setSubtotal(item.calculateSubtotal());
            order.getOrderItems().add(item);

            catalogService.recordSold(product, item.getQuantity());
        }

        Voucher voucher = catalogService.resolveVoucher(request.voucherCode());
        order.setVoucherCode(voucher != null ? voucher.getCode() : null);
        order.calculateTotal(voucher);
        if (voucher != null) catalogService.recordVoucherUsage(voucher);

        return orderRepository.save(order);
    }

    // ------------------------------------------------------------------
    // UPDATE — status order umum (kasir/admin)
    // ------------------------------------------------------------------

    @Transactional
    public Optional<Order> updateStatus(Integer id, String newStatus) {
        if (newStatus == null || !VALID_STATUSES.contains(newStatus)) {
            throw new IllegalArgumentException(
                    "Status tidak valid. Pilihan: " + VALID_STATUSES);
        }
        return orderRepository.findByIdAndIsDeletedFalse(id)
                .map(order -> {
                    order.setStatus(newStatus);
                    return orderRepository.save(order);
                });
    }

    // ------------------------------------------------------------------
    // UPDATE — status dapur (chef/kitchen staff)  ← BARU
    // ------------------------------------------------------------------

    /**
     * Ubah kitchen_status sesuai alur dapur: queued → preparing → ready → completed.
     *
     * Validasi transisi: status baru harus lebih maju dari status saat ini
     * (tidak boleh mundur). Ini mencegah bug seperti order yang sudah
     * "ready" kembali ke "preparing" karena double-klik atau race condition.
     *
     * @throws IllegalArgumentException jika status tidak dikenal atau transisi mundur
     */
    @Transactional
    public Optional<Order> updateKitchenStatus(Integer id, String newKitchenStatus) {
        if (newKitchenStatus == null || !KITCHEN_FLOW.contains(newKitchenStatus)) {
            throw new IllegalArgumentException(
                    "Kitchen status tidak valid: \"" + newKitchenStatus + "\". " +
                    "Alur yang tersedia: " + KITCHEN_FLOW);
        }

        return orderRepository.findByIdAndIsDeletedFalse(id)
                .map(order -> {
                    int currentIdx = KITCHEN_FLOW.indexOf(order.getKitchenStatus());
                    int newIdx     = KITCHEN_FLOW.indexOf(newKitchenStatus);

                    if (newIdx <= currentIdx) {
                        throw new IllegalArgumentException(
                                "Transisi status mundur tidak diizinkan: " +
                                order.getKitchenStatus() + " → " + newKitchenStatus);
                    }

                    order.setKitchenStatus(newKitchenStatus);
                    return orderRepository.save(order);
                });
    }

    // ------------------------------------------------------------------
    // SOFT DELETE
    // ------------------------------------------------------------------

    @Transactional
    public boolean softDelete(Integer id) {
        return orderRepository.findByIdAndIsDeletedFalse(id)
                .map(order -> {
                    order.setDeleted(true);
                    orderRepository.save(order);
                    return true;
                })
                .orElse(false);
    }

    // ------------------------------------------------------------------
    // HELPER
    // ------------------------------------------------------------------

    private String generateOrderCode() {
        String datePart = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyMMdd"));
        return String.format("ORD-%s-%04d", datePart, orderRepository.count() + 1);
    }
}