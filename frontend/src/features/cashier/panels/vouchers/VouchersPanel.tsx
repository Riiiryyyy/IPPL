/*
 * Copyright (c) 2026 Averion
 * Email: security@averion.id
 *
 * PROPRIETARY LICENSE
 *
 * This software is the confidential and proprietary information of Averion.
 * Unauthorized reproduction, distribution, or modification of this source code
 * is strictly prohibited.
 *
 * WARNING: Modifying this source code without permission is a criminal offense.
 */

import { useState } from 'react';
import { Plus, Pencil, Trash2, Save, X, Percent, Banknote, CalendarClock } from 'lucide-react';
import { apiService } from '@/services/api';
import SkeletonBox from '@/components/atoms/SkeletonBox';
import type { Voucher } from '@/core/types';
import { t, locale } from '@/i18n';

// ==================== Types ====================
interface VouchersPanelProps {
    permissions?: string[];
}

// ==================== Skeleton ====================
const VouchersSkeleton = () => (
    <div className="admin-table-container">
        <table className="admin-table">
            <thead><tr><th>{t('vch.th.code')}</th><th>{t('vch.th.type')}</th><th>{t('vch.th.value')}</th><th>{t('vch.th.limit')}</th><th>{t('vch.th.expiryShort')}</th><th>{t('c.status')}</th><th>{t('c.actions')}</th></tr></thead>
            <tbody>
                {Array(4).fill(0).map((_, i) => (
                    <tr key={i}>
                        <td><SkeletonBox width="120px" height="16px" /></td>
                        <td><SkeletonBox width="80px" height="24px" style={{ borderRadius: '20px' }} /></td>
                        <td><SkeletonBox width="80px" height="16px" /></td>
                        <td><SkeletonBox width="60px" height="16px" /></td>
                        <td><SkeletonBox width="100px" height="16px" /></td>
                        <td><SkeletonBox width="60px" height="24px" style={{ borderRadius: '20px' }} /></td>
                        <td><div style={{ display: 'flex', gap: 8 }}><SkeletonBox width="28px" height="28px" /><SkeletonBox width="28px" height="28px" /></div></td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);

// ==================== Helpers ====================
function isExpired(expiryDate: string): boolean {
    return new Date(expiryDate) < new Date();
}

function formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatValue(voucher: Voucher): string {
    if (voucher.type === 'percentage') return `${voucher.value}%`;
    return `Rp ${voucher.value.toLocaleString(locale())}`;
}

// ==================== VouchersPanel ====================
function VouchersPanel({ permissions = [] }: VouchersPanelProps) {
    const can = (perm: string) => permissions.length === 0 || permissions.includes(perm);
    const hasActions = can('voucher:update') || can('voucher:delete');

    const [vouchers, setVouchers] = useState<Voucher[]>(apiService.getVouchers());
    const [loading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<Voucher | null>(null);
    const [formData, setFormData] = useState({ code: '', type: 'percentage' as Voucher['type'], value: '', limit: '', expiry_date: '' });

    const reload = () => setVouchers(apiService.getVouchers());

    const handleAdd = () => {
        setEditing(null);
        setFormData({ code: '', type: 'percentage', value: '', limit: '', expiry_date: '' });
        setShowModal(true);
    };

    const handleEdit = (v: Voucher) => {
        setEditing(v);
        setFormData({ code: v.code, type: v.type, value: v.value.toString(), limit: v.limit.toString(), expiry_date: v.expiry_date });
        setShowModal(true);
    };

    const handleDelete = async (code: string) => {
        if (confirm(t('vch.deleteConfirm', { code }))) {
            try {
                await apiService.deleteVoucher(code);
            } catch (e) {
                alert(e instanceof Error ? e.message : t('vch.deleteFail'));
            }
            reload();
        }
    };

    const handleSubmit = async () => {
        try {
            await apiService.saveVoucher(editing ? editing.code : null, {
                code: formData.code,
                type: formData.type,
                value: parseFloat(formData.value) || 0,
                limit: parseInt(formData.limit) || 0,
                expiry_date: formData.expiry_date,
            });
        } catch (e) {
            alert(e instanceof Error ? e.message : t('vch.saveFail'));
        }
        setShowModal(false);
        reload();
    };

    if (loading) return <VouchersSkeleton />;

    return (
        <div className="admin-panel">
            <div className="admin-page-header">
                <div>
                    <h2>{t('vch.title')}</h2>
                    <p>{t('vch.subtitle')}</p>
                </div>
                {can('voucher:create') && (
                    <button className="admin-btn primary" onClick={handleAdd}><Plus size={18} /> {t('vch.add')}</button>
                )}
            </div>

            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>{t('vch.th.code')}</th>
                            <th>{t('vch.th.type')}</th>
                            <th>{t('vch.th.value')}</th>
                            <th>{t('vch.th.limit')}</th>
                            <th>{t('vch.th.expiry')}</th>
                            <th>{t('c.status')}</th>
                            {hasActions && <th>{t('c.actions')}</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {vouchers.map(v => (
                            <tr key={v.code}>
                                <td><span style={{ fontWeight: 600, fontFamily: 'monospace', letterSpacing: '0.5px' }}>{v.code}</span></td>
                                <td>
                                    <span className={`status-badge ${v.type === 'percentage' ? 'confirmed' : 'reserved'}`}>
                                        {v.type === 'percentage' ? <><Percent size={12} /> {t('vch.percentage')}</> : <><Banknote size={12} /> {t('vch.fixed')}</>}
                                    </span>
                                </td>
                                <td className="price">{formatValue(v)}</td>
                                <td>{v.limit}</td>
                                <td>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <CalendarClock size={14} style={{ color: 'var(--color-text-muted)' }} />
                                        {formatDate(v.expiry_date)}
                                    </span>
                                </td>
                                <td>
                                    <span className={`status-badge ${isExpired(v.expiry_date) ? 'cancelled' : 'completed'}`}>
                                        {isExpired(v.expiry_date) ? t('vch.expired') : t('vch.active')}
                                    </span>
                                </td>
                                {hasActions && (
                                    <td>
                                        <div className="action-btns">
                                            {can('voucher:update') && <button className="action-btn edit" onClick={() => handleEdit(v)}><Pencil size={16} /></button>}
                                            {can('voucher:delete') && <button className="action-btn delete" onClick={() => handleDelete(v.code)}><Trash2 size={16} /></button>}
                                        </div>
                                    </td>
                                )}
                            </tr>
                        ))}
                        {vouchers.length === 0 && (
                            <tr><td colSpan={hasActions ? 7 : 6} className="admin-empty">{t('vch.none')}</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="admin-modal" onClick={e => e.stopPropagation()}>
                        <div className="admin-modal-header">
                            <h3>{editing ? t('vch.editTitle') : t('vch.addTitle')}</h3>
                            <button className="close-btn" onClick={() => setShowModal(false)}><X size={20} /></button>
                        </div>
                        <div className="admin-modal-body">
                            <div className="form-group">
                                <label>{t('vch.f.code')}</label>
                                <input type="text" value={formData.code} onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })} placeholder={t('vch.f.codePh')} style={{ fontFamily: 'monospace', letterSpacing: '1px' }} />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>{t('vch.f.type')}</label>
                                    <select value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value as Voucher['type'] })}>
                                        <option value="percentage">{t('vch.f.typePct')}</option>
                                        <option value="fixed">{t('vch.f.typeFixed')}</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>{t('vch.f.value')}</label>
                                    <input type="number" value={formData.value} onChange={e => setFormData({ ...formData, value: e.target.value })} placeholder={formData.type === 'percentage' ? t('vch.f.valuePctPh') : t('vch.f.valueFixedPh')} />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>{t('vch.f.limit')}</label>
                                    <input type="number" value={formData.limit} onChange={e => setFormData({ ...formData, limit: e.target.value })} placeholder={t('vch.f.limitPh')} />
                                </div>
                                <div className="form-group">
                                    <label>{t('vch.f.expiry')}</label>
                                    <input type="date" value={formData.expiry_date} onChange={e => setFormData({ ...formData, expiry_date: e.target.value })} />
                                </div>
                            </div>
                        </div>
                        <div className="admin-modal-footer">
                            <button className="admin-btn secondary" onClick={() => setShowModal(false)}>{t('c.cancel')}</button>
                            <button className="admin-btn primary" onClick={handleSubmit}><Save size={18} /> {t('c.save')}</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default VouchersPanel;
