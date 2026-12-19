import { useState } from "react";
import { Plus, Trash2, Save, X, RefreshCw, Pencil } from "lucide-react";
import { apiService } from "@/services/api";
import SkeletonBox from "@/components/atoms/SkeletonBox";
import type { Table } from "@/core/types";
import { t, tr, lbl } from "@/i18n";

// ─── Konstanta ────────────────────────────────────────────────────────────────

const STATUS_CYCLE: Table["status"][] = ["available", "occupied", "reserved"];

function nextStatus(current: Table["status"]): Table["status"] {
  const idx = STATUS_CYCLE.indexOf(current);
  return STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length];
}

// Mode modal: 'add' untuk tambah baru, 'edit' untuk ubah data
type ModalMode = "add" | "edit";

interface FormData {
  name: string;
  capacity: string; // string agar input number lebih mudah dikontrol
}

const EMPTY_FORM: FormData = { name: "", capacity: "" };

// ─── Skeleton ─────────────────────────────────────────────────────────────────

const TableCardsSkeleton = () => (
  <div className="admin-grid-cards">
    {[1, 2, 3, 4, 5, 6].map((i) => (
      <div key={i} className="table-card">
        <div className="table-card-header">
          <SkeletonBox width="80px" height="16px" />
          <SkeletonBox
            width="60px"
            height="24px"
            style={{ borderRadius: "20px" }}
          />
        </div>
      </div>
    ))}
  </div>
);

// ─── TablesPanel ──────────────────────────────────────────────────────────────

interface TablesPanelProps {
  permissions?: string[];
}

function TablesPanel({ permissions = [] }: TablesPanelProps) {
  const can = (perm: string) =>
    permissions.length === 0 || permissions.includes(perm);

  const [tables, setTables] = useState<Table[]>(apiService.getTables());
  const [loading] = useState(false);

  // Modal state — satu modal dipakai untuk Add dan Edit
  const [modalMode, setModalMode] = useState<ModalMode>("add");
  const [showModal, setShowModal] = useState(false);
  const [editTarget, setEditTarget] = useState<Table | null>(null);
  const [formData, setFormData] = useState<FormData>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  // Status-toggle state
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  // ── Helpers ───────────────────────────────────────────────────────────────

  const reload = () => setTables(apiService.getTables());

  const closeModal = () => {
    setShowModal(false);
    setEditTarget(null);
    setFormData(EMPTY_FORM);
  };

  // ── Buka modal Add ────────────────────────────────────────────────────────

  const handleAdd = () => {
    setModalMode("add");
    setFormData(EMPTY_FORM);
    setEditTarget(null);
    setShowModal(true);
  };

  // ── Buka modal Edit (prefill data meja yang dipilih) ──────────────────────

  const handleEdit = (table: Table) => {
    setModalMode("edit");
    setFormData({
      name: table.name,
      capacity: table.capacity != null ? String(table.capacity) : "",
    });
    setEditTarget(table);
    setShowModal(true);
  };

  // ── Submit modal (Add atau Edit) ───────────────────────────────────────────

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      alert(t("tbl.nameRequired"));
      return;
    }

    setSaving(true);
    try {
      if (modalMode === "add") {
        await apiService.createTable({
          name: formData.name.trim(),
          capacity: formData.capacity ? Number(formData.capacity) : undefined,
        });
      } else if (editTarget) {
        // Hanya kirim field yang memang berubah
        await apiService.updateTable(editTarget.id, {
          name: formData.name.trim(),
          capacity: formData.capacity ? Number(formData.capacity) : undefined,
        });

        // Optimistic update cache lokal agar perubahan langsung terlihat
        setTables((prev) =>
          prev.map((tb) =>
            tb.id === editTarget.id
              ? {
                  ...tb,
                  name: formData.name.trim(),
                  capacity: formData.capacity
                    ? Number(formData.capacity)
                    : tb.capacity,
                }
              : tb,
          ),
        );
      }

      closeModal();
      if (modalMode === "add") reload(); // Add perlu reload untuk dapat id dari server
    } catch (e) {
      alert(e instanceof Error ? e.message : t("tbl.saveFail"));
    } finally {
      setSaving(false);
    }
  };

  // ── Hapus meja ────────────────────────────────────────────────────────────

  const handleDelete = async (id: number) => {
    if (!confirm(t("tbl.deleteConfirm"))) return;
    try {
      await apiService.deleteTable(id);
    } catch (e) {
      alert(e instanceof Error ? e.message : t("tbl.deleteFail"));
    }
    reload();
  };

  // ── Ubah status meja ──────────────────────────────────────────────────────

  const handleStatusChange = async (
    table: Table,
    newStatus: Table["status"],
  ) => {
    if (updatingId !== null) return;
    const prevStatus = table.status;

    setTables((prev) =>
      prev.map((tb) => (tb.id === table.id ? { ...tb, status: newStatus } : tb)),
    );
    setUpdatingId(table.id);

    try {
      await apiService.updateTableStatus(table.id, newStatus);
    } catch (e) {
      setTables((prev) =>
        prev.map((tb) => (tb.id === table.id ? { ...tb, status: prevStatus } : tb)),
      );
      alert(e instanceof Error ? e.message : t("tbl.statusFail"));
    } finally {
      setUpdatingId(null);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="admin-panel">
      {/* Header */}
      <div className="admin-page-header">
        <div>
          <h2>{t("tbl.title")}</h2>
          <p>{t("tbl.subtitle")}</p>
        </div>
        {can("table:create") && (
          <button className="admin-btn primary" onClick={handleAdd}>
            <Plus size={18} /> {t("tbl.add")}
          </button>
        )}
      </div>

      {/* Grid kartu meja */}
      <div className="admin-grid-cards">
        {loading ? (
          <TableCardsSkeleton />
        ) : (
          tables.map((table) => {
            const isUpdating = updatingId === table.id;
            const next = nextStatus(table.status);

            return (
              <div key={table.id} className={`table-card ${table.status}`}>
                {/* Nama + badge status */}
                <div className="table-card-header">
                  <span className="table-name">{tr(table.name)}</span>
                  <span className={`table-status ${table.status}`}>
                    {lbl("st", table.status)}
                  </span>
                </div>

                {/* Kapasitas */}
                {table.capacity != null && (
                  <div
                    style={{
                      fontSize: "12px",
                      color: "var(--color-text-muted)",
                      padding: "0 16px 8px",
                    }}
                  >
                    {t("tbl.capacity", { n: table.capacity })}
                  </div>
                )}

                {/* Tombol aksi */}
                <div className="table-card-actions">
                  {/* Cycle status yang sudah dirapikan */}
                  {can("table:update") && (
                    <button
                      className="action-btn edit"
                      title={
                        isUpdating
                          ? t("tbl.saving")
                          : t("tbl.changeTo", { s: lbl("st", next) })
                      }
                      disabled={isUpdating}
                      onClick={() => handleStatusChange(table, next)}
                    >
                      <RefreshCw
                        size={16}
                        style={{
                          animation: isUpdating
                            ? "spin 0.8s linear infinite"
                            : undefined,
                        }}
                      />
                    </button>
                  )}

                  {/* Edit — buka modal prefill */}
                  {can("table:update") && (
                    <button
                      className="action-btn edit"
                      title={t("tbl.editTip")}
                      onClick={() => handleEdit(table)}
                    >
                      <Pencil size={16} />
                    </button>
                  )}

                  {/* Hapus */}
                  {can("table:delete") && (
                    <button
                      className="action-btn delete"
                      title={t("tbl.deleteTip")}
                      onClick={() => handleDelete(table.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ── Modal Add / Edit ── */}
      {showModal && (
        <div className="admin-modal-overlay" onClick={closeModal}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            {/* Header modal berubah sesuai mode */}
            <div className="admin-modal-header">
              <h3>
                {modalMode === "add"
                  ? t("tbl.addTitle")
                  : t("tbl.editTitle", { name: tr(editTarget?.name) })}
              </h3>
              <button className="close-btn" onClick={closeModal}>
                <X size={20} />
              </button>
            </div>

            <div className="admin-modal-body">
              {/* Nama */}
              <div className="form-group">
                <label>{t("tbl.f.name")}</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((f) => ({ ...f, name: e.target.value }))
                  }
                  placeholder={t("tbl.f.namePh")}
                  autoFocus
                />
              </div>

              {/* Kapasitas */}
              <div className="form-group">
                <label>{t("tbl.f.capacity")}</label>
                <input
                  type="number"
                  min={1}
                  value={formData.capacity}
                  onChange={(e) =>
                    setFormData((f) => ({ ...f, capacity: e.target.value }))
                  }
                  placeholder={t("tbl.f.capacityPh")}
                />
              </div>
            </div>

            <div className="admin-modal-footer">
              <button
                className="admin-btn secondary"
                onClick={closeModal}
                disabled={saving}
              >
                {t("c.cancel")}
              </button>
              <button
                className="admin-btn primary"
                onClick={handleSubmit}
                disabled={saving}
              >
                <Save size={18} />
                {saving ? t("tbl.saving") : t("c.save")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TablesPanel;
