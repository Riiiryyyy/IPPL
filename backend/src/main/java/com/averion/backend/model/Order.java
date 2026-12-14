package com.averion.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders")
public class Order {

    public static final String TYPE_DINE_IN  = "dine-in";
    public static final String TYPE_TAKEAWAY = "takeaway";

    /**
     * Status dapur — alur linier yang dikendalikan dari KitchenOverviewPanel.
     *
     *   queued → preparing → ready → completed
     *
     * Dipisah dari status order (completed/pending/cancelled) dan
     * payment_status (paid/pending) agar masing-masing domain tidak
     * mencampur tanggung-jawab.
     *
     * Kolom baru di DB — tambahkan migrasi:
     *   ALTER TABLE orders
     *     ADD COLUMN kitchen_status VARCHAR(20) NOT NULL DEFAULT 'queued';
     */
    public static final String KITCHEN_QUEUED    = "queued";
    public static final String KITCHEN_PREPARING = "preparing";
    public static final String KITCHEN_READY     = "ready";
    public static final String KITCHEN_COMPLETED = "completed";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(unique = true)
    private String orderCode;

    @JsonIgnore
    @ManyToOne
    @JoinColumn(name = "table_id")
    private CoffeeTable table;

    @Column(nullable = false)
    private String orderType;

    /** Status order umum: completed / pending / cancelled. */
    @Column(nullable = false)
    private String status = "completed";

    /** cash / qris. */
    private String paymentMethod;

    /** paid / pending / completed / cancelled. */
    private String paymentStatus;

    /**
     * Status dapur: queued / preparing / ready / completed.
     * Default "queued" agar setiap order baru langsung masuk antrean dapur.
     */
    @Column(nullable = false)
    private String kitchenStatus = KITCHEN_QUEUED;

    private double subtotal;
    private double discount;
    private double tax;
    private double total;

    private String voucherCode;

    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(nullable = false)
    private boolean isDeleted = false;

    @JsonProperty("order_items")
    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> orderItems = new ArrayList<>();

    public Order() {}

    @JsonProperty("table_id")
    public Integer getTableId() {
        return table != null ? table.getId() : null;
    }

    public void calculateTotal(Voucher voucher) {
        this.subtotal = orderItems.stream().mapToDouble(OrderItem::getSubtotal).sum();
        this.discount = voucher != null ? voucher.calculateDiscount(subtotal) : 0;
        this.tax      = Math.round((subtotal - discount) * 0.12);
        this.total    = subtotal - discount + tax;
    }

    // Getters & Setters
    public Integer getId()                               { return id; }
    public void setId(Integer id)                        { this.id = id; }
    public String getOrderCode()                         { return orderCode; }
    public void setOrderCode(String v)                   { this.orderCode = v; }
    public CoffeeTable getTable()                        { return table; }
    public void setTable(CoffeeTable table)              { this.table = table; }
    public String getOrderType()                         { return orderType; }
    public void setOrderType(String v)                   { this.orderType = v; }
    public String getStatus()                            { return status; }
    public void setStatus(String status)                 { this.status = status; }
    public String getPaymentMethod()                     { return paymentMethod; }
    public void setPaymentMethod(String v)               { this.paymentMethod = v; }
    public String getPaymentStatus()                     { return paymentStatus; }
    public void setPaymentStatus(String v)               { this.paymentStatus = v; }

    @JsonProperty("kitchen_status")
    public String getKitchenStatus()                     { return kitchenStatus; }
    public void setKitchenStatus(String kitchenStatus)   { this.kitchenStatus = kitchenStatus; }

    public double getSubtotal()                          { return subtotal; }
    public void setSubtotal(double v)                    { this.subtotal = v; }
    public double getDiscount()                          { return discount; }
    public void setDiscount(double v)                    { this.discount = v; }
    public double getTax()                               { return tax; }
    public void setTax(double v)                         { this.tax = v; }
    public double getTotal()                             { return total; }
    public void setTotal(double v)                       { this.total = v; }
    public String getVoucherCode()                       { return voucherCode; }
    public void setVoucherCode(String v)                 { this.voucherCode = v; }
    public LocalDateTime getCreatedAt()                  { return createdAt; }
    public void setCreatedAt(LocalDateTime v)            { this.createdAt = v; }
    public boolean isDeleted()                           { return isDeleted; }
    public void setDeleted(boolean deleted)              { this.isDeleted = deleted; }
    public List<OrderItem> getOrderItems()               { return orderItems; }
    public void setOrderItems(List<OrderItem> items)     { this.orderItems = items; }
}