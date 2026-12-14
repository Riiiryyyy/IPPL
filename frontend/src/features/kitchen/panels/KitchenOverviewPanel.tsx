import { useState, useEffect, useCallback } from "react";
import {
  ChefHat,
  Clock,
  CheckCircle2,
  AlertCircle,
  Timer,
  Flame,
  UtensilsCrossed,
  TrendingUp,
  RefreshCw,
  PlayCircle,
  CheckCheck,
} from "lucide-react";
import type { Order } from "@/core/types";

// ─── Tipe & Konstanta ─────────────────────────────────────────────────────────

/** Status dapur — harus cocok dengan konstanta di Order.java */
type KitchenStatus = "queued" | "preparing" | "ready" | "completed";

const KITCHEN_LABEL: Record<KitchenStatus, string> = {
  queued: "Antrean",
  preparing: "Sedang Dimasak",
  ready: "Siap Saji",
  completed: "Selesai",
};

const KITCHEN_COLOR: Record<KitchenStatus, string> = {
  queued: "#94a3b8",
  preparing: "#f59e0b",
  ready: "#10b981",
  completed: "#3b82f6",
};

/** Extend interface Order lokal dengan kitchen_status yang belum ada di types global */
interface KitchenOrder extends Order {
  kitchen_status?: KitchenStatus;
}

// ─── Helper ───────────────────────────────────────────────────────────────────

function timeAgo(isoString: string): string {
  const diff = Math.floor((Date.now() - new Date(isoString).getTime()) / 1000);
  if (diff < 60) return `${diff}d yang lalu`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m yang lalu`;
  return `${Math.floor(diff / 3600)}j yang lalu`;
}

function formatTime(isoString: string): string {
  return new Date(isoString).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ─── Sub-komponen: kartu order aktif (queued / preparing / ready) ─────────────

interface OrderCardProps {
  order: KitchenOrder;
  onAction: (orderId: number, nextStatus: KitchenStatus) => Promise<void>;
  loadingId: number | null;
}

function OrderCard({ order, onAction, loadingId }: OrderCardProps) {
  const ks = order.kitchen_status ?? "queued";
  const isLoading = loadingId === order.id;

  // Tombol dan label berbeda tiap status
  const actionConfig: Record<
    Exclude<KitchenStatus, "completed">,
    {
      label: string;
      nextStatus: KitchenStatus;
      icon: React.ReactNode;
      className: string;
    }
  > = {
    queued: {
      label: "Mulai Masak",
      nextStatus: "preparing",
      icon: <PlayCircle size={15} />,
      className: "kitchen-btn start",
    },
    preparing: {
      label: "Selesai Masak",
      nextStatus: "ready",
      icon: <CheckCheck size={15} />,
      className: "kitchen-btn done",
    },
    ready: {
      label: "Sudah Disajikan",
      nextStatus: "completed",
      icon: <CheckCircle2 size={15} />,
      className: "kitchen-btn served",
    },
  };

  const action = ks !== "completed" ? actionConfig[ks] : null;

  return (
    <div className={`kitchen-order-card ${ks}`}>
      {/* Baris atas: kode order + badge status + waktu */}
      <div className="kitchen-card-header">
        <div className="kitchen-card-id">
          <span className="order-code">#{order.order_code ?? order.id}</span>
          <span className={`kitchen-badge ${ks}`}>{KITCHEN_LABEL[ks]}</span>
        </div>
        <div className="kitchen-card-meta">
          <span className="order-type-tag">{order.order_type}</span>
          {order.table_id && (
            <span className="table-tag">Meja {order.table_id}</span>
          )}
          <span className="order-time">{formatTime(order.created_at)}</span>
        </div>
      </div>

      {/* Daftar item */}
      <ul className="kitchen-item-list">
        {(order.order_items ?? []).map((item, i) => (
          <li key={i} className="kitchen-item-row">
            <span className="item-qty">×{item.quantity}</span>
            <span className="item-name">
              {item.product?.name ?? `Item #${item.id}`}
            </span>
            {item.size && (
              <span className="item-variant">{item.size.name}</span>
            )}
          </li>
        ))}
      </ul>

      {/* Footer: waktu berlalu + tombol aksi */}
      <div className="kitchen-card-footer">
        <span className="time-ago">
          <Clock size={12} /> {timeAgo(order.created_at)}
        </span>

        {action && (
          <button
            className={action.className}
            disabled={isLoading}
            onClick={() => onAction(order.id, action.nextStatus)}
          >
            {isLoading ? (
              <RefreshCw
                size={14}
                style={{ animation: "spin 0.8s linear infinite" }}
              />
            ) : (
              action.icon
            )}
            <span>{isLoading ? "Menyimpan…" : action.label}</span>
          </button>
        )}
      </div>
    </div>
  );
}

// ─── KitchenOverviewPanel ─────────────────────────────────────────────────────

function KitchenOverviewPanel() {
  const [orders, setOrders] = useState<KitchenOrder[]>([]);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<number | null>(null);

  // ── Fetch orders dari API nyata ──────────────────────────────────────────

  const fetchOrders = useCallback(async () => {
    setFetching(true);
    setError(null);
    try {
      const res = await fetch("/api/orders", {
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data: KitchenOrder[] = await res.json();
      setOrders(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal memuat data pesanan.");
    } finally {
      setFetching(false);
    }
  }, []);

  // Mount + auto-refresh tiap 30 detik
  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 30_000);
    return () => clearInterval(interval);
  }, [fetchOrders]);

  // ── Ubah kitchen_status (Mulai Masak / Selesai Masak / Sajikan) ──────────

  const handleKitchenAction = async (
    orderId: number,
    nextStatus: KitchenStatus,
  ) => {
    if (loadingId !== null) return;

    // Optimistic update
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, kitchen_status: nextStatus } : o,
      ),
    );
    setLoadingId(orderId);

    try {
      const res = await fetch(`/api/orders/${orderId}/kitchen-status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        // PERBAIKAN DI SINI: Kirim kedua format agar backend pasti bisa baca
        body: JSON.stringify({
          kitchenStatus: nextStatus,
          kitchen_status: nextStatus,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.message ?? `Gagal update status (${res.status})`);
      }
      // Konfirmasi dengan data server
      const updated: KitchenOrder = await res.json();
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
    } catch (e) {
      // Rollback jika gagal
      fetchOrders();
      alert(e instanceof Error ? e.message : "Gagal mengubah status pesanan.");
    } finally {
      setLoadingId(null);
    }
  };

  // ── Hitung metrik dari data real ─────────────────────────────────────────

  const byKitchenStatus = (ks: KitchenStatus) =>
    orders.filter((o) => (o.kitchen_status ?? "queued") === ks);

  const queuedOrders = byKitchenStatus("queued");
  const preparingOrders = byKitchenStatus("preparing");
  const readyOrders = byKitchenStatus("ready");
  const completedOrders = byKitchenStatus("completed");

  const activeOrders = [...queuedOrders, ...preparingOrders, ...readyOrders];

  const totalItemsToday = orders.reduce(
    (sum, o) =>
      sum +
      (o.order_items ?? []).reduce((s, item) => s + (item.quantity || 1), 0),
    0,
  );

  const completionRate =
    orders.length > 0
      ? Math.round((completedOrders.length / orders.length) * 100)
      : 0;

  const recentCompleted = [...completedOrders]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    )
    .slice(0, 6);

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="admin-panel">
      {/* Header */}
      <div className="admin-page-header">
        <div>
          <h2>Kitchen Dashboard 🍳</h2>
          <p>Real-time order queue and kitchen performance</p>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <button
            className="admin-btn secondary"
            onClick={fetchOrders}
            disabled={fetching}
            title="Refresh manual"
            style={{ padding: "6px 12px" }}
          >
            <RefreshCw
              size={15}
              style={{
                animation: fetching ? "spin 0.8s linear infinite" : undefined,
              }}
            />
          </button>
          <div className="kitchen-live-badge">
            <span className="live-dot" />
            LIVE
          </div>
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div className="kitchen-error-banner">
          <AlertCircle size={16} />
          <span>{error}</span>
          <button onClick={fetchOrders}>Coba Lagi</button>
        </div>
      )}

      {/* Stats Cards */}
      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <div className="stat-icon-wrapper">
            <AlertCircle size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Antrean</span>
            <span className="stat-value">
              {fetching ? "…" : queuedOrders.length}
            </span>
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="stat-icon-wrapper">
            <Flame size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Sedang Dimasak</span>
            <span className="stat-value">
              {fetching ? "…" : preparingOrders.length}
            </span>
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="stat-icon-wrapper">
            <CheckCircle2 size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Siap Saji</span>
            <span className="stat-value">
              {fetching ? "…" : readyOrders.length}
            </span>
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="stat-icon-wrapper">
            <Timer size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Selesai Hari Ini</span>
            <span className="stat-value">
              {fetching ? "…" : completedOrders.length}
            </span>
          </div>
        </div>
      </div>

      {/* Metrik performa */}
      <div className="kitchen-metrics-row">
        <div className="kitchen-metric-card">
          <div className="metric-header">
            <UtensilsCrossed size={18} />
            <span>Item Diproses</span>
          </div>
          <div className="metric-value">{totalItemsToday}</div>
          <div className="metric-subtitle">dari {orders.length} pesanan</div>
        </div>
        <div className="kitchen-metric-card">
          <div className="metric-header">
            <TrendingUp size={18} />
            <span>Completion Rate</span>
          </div>
          <div className="metric-value">{completionRate}%</div>
          <div className="metric-bar">
            <div
              className="metric-bar-fill"
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>
        <div className="kitchen-metric-card">
          <div className="metric-header">
            <ChefHat size={18} />
            <span>Pesanan Aktif</span>
          </div>
          <div className="metric-value">{activeOrders.length}</div>
          <div className="metric-subtitle">perlu perhatian</div>
        </div>
      </div>

      {/* Distribusi status */}
      <div className="kitchen-distribution">
        <h3>
          <Clock size={18} /> Distribusi Status
        </h3>
        <div className="distribution-bars">
          {(
            [
              { label: "Antrean", count: queuedOrders.length, ks: "queued" },
              {
                label: "Sedang Dimasak",
                count: preparingOrders.length,
                ks: "preparing",
              },
              { label: "Siap Saji", count: readyOrders.length, ks: "ready" },
              {
                label: "Selesai",
                count: completedOrders.length,
                ks: "completed",
              },
            ] as const
          ).map((item) => {
            const pct =
              orders.length > 0 ? (item.count / orders.length) * 100 : 0;
            const color = KITCHEN_COLOR[item.ks];
            return (
              <div key={item.ks} className="distribution-item">
                <div className="distribution-label">
                  <span
                    className="distribution-dot"
                    style={{ background: color }}
                  />
                  <span>{item.label}</span>
                  <span className="distribution-count">{item.count}</span>
                </div>
                <div className="distribution-bar-track">
                  <div
                    className="distribution-bar-fill"
                    style={{ width: `${pct}%`, background: color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Antrean Aktif (queued + preparing + ready) ── */}
      <div className="kitchen-queue-section">
        <h3>
          <Flame size={18} />
          Pesanan Aktif
          {activeOrders.length > 0 && (
            <span className="queue-count-badge">{activeOrders.length}</span>
          )}
        </h3>

        {fetching && orders.length === 0 ? (
          /* Skeleton saat loading pertama */
          <div className="kitchen-skeleton-grid">
            {[1, 2, 3].map((i) => (
              <div key={i} className="kitchen-order-card skeleton">
                <div className="skeleton-line w-60" />
                <div className="skeleton-line w-40" />
                <div className="skeleton-line w-80" />
              </div>
            ))}
          </div>
        ) : activeOrders.length === 0 ? (
          <div className="admin-empty-state">
            <ChefHat size={36} />
            <p>Tidak ada pesanan aktif saat ini</p>
          </div>
        ) : (
          <div className="kitchen-active-grid">
            {/* Tampilkan urut: queued dulu, lalu preparing, lalu ready */}
            {[...queuedOrders, ...preparingOrders, ...readyOrders].map(
              (order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onAction={handleKitchenAction}
                  loadingId={loadingId}
                />
              ),
            )}
          </div>
        )}
      </div>

      {/* ── Feed pesanan yang baru selesai ── */}
      <div className="kitchen-recent-feed">
        <h3>
          <CheckCircle2 size={18} /> Baru Selesai
        </h3>
        {recentCompleted.length === 0 ? (
          <div className="admin-empty-state">
            <ChefHat size={32} />
            <p>Belum ada pesanan yang selesai</p>
          </div>
        ) : (
          <div className="kitchen-feed-list">
            {recentCompleted.map((order) => (
              <div key={order.id} className="kitchen-feed-item">
                <div className="feed-order-id">
                  #{order.order_code ?? order.id}
                </div>
                <div className="feed-order-type">{order.order_type}</div>
                <div className="feed-order-items">
                  {(order.order_items ?? []).length} item
                </div>
                <div className="feed-order-time">
                  {formatTime(order.created_at)}
                </div>
                <span className="status-badge completed">Selesai</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default KitchenOverviewPanel;
