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
import { Plus, Pencil, Ban, Save, X, Building2, Mail, CheckCircle } from 'lucide-react';
import { mockService } from '@/services/mock';
import type { Tenant, Subscription } from '@/core/types';
import { t, type MessageKey } from '@/i18n';

// ==================== Types ====================
interface TenantsPanelProps {
    permissions?: string[];
}

// ==================== TenantsPanel ====================
function TenantsPanel({ permissions = [] }: TenantsPanelProps) {
    const can = (perm: string) => permissions.length === 0 || permissions.includes(perm);

    const [tenants] = useState<Tenant[]>(mockService.getTenants());
    const [subscriptions] = useState<Subscription[]>(mockService.getSubscriptions());
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<Tenant | null>(null);
    const [formData, setFormData] = useState({ company_name: '', owner_email: '', status: 'active' as Tenant['status'] });

    const getSub = (tenantId: string) => subscriptions.find(s => s.tenant_id === tenantId);

    const handleAdd = () => {
        setEditing(null);
        setFormData({ company_name: '', owner_email: '', status: 'active' });
        setShowModal(true);
    };

    const handleEdit = (tn: Tenant) => {
        setEditing(tn);
        setFormData({ company_name: tn.company_name, owner_email: tn.owner_email, status: tn.status });
        setShowModal(true);
    };

    const handleSuspend = (id: string) => {
        if (confirm(t('ten.suspendConfirm'))) {
            console.log('Suspend tenant:', id);
        }
    };

    const handleActivate = (id: string) => {
        console.log('Activate tenant:', id);
    };

    const handleSubmit = () => {
        if (editing) console.log('Update tenant:', editing.id, formData);
        else console.log('Create tenant:', formData);
        setShowModal(false);
    };

    const getPlanBadge = (plan?: string) => {
        switch (plan) {
            case 'enterprise': return 'confirmed';
            case 'pro': return 'reserved';
            default: return 'pending';
        }
    };

    return (
        <div className="admin-panel">
            <div className="admin-page-header">
                <div>
                    <h2>{t('ten.title')}</h2>
                    <p>{t('ten.subtitle')}</p>
                </div>
                {can('staff:create') && (
                    <button className="admin-btn primary" onClick={handleAdd}><Plus size={18} /> {t('ten.add')}</button>
                )}
            </div>

            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>{t('ten.th.company')}</th>
                            <th>{t('ten.th.owner')}</th>
                            <th>{t('ten.th.plan')}</th>
                            <th>{t('ten.th.monthly')}</th>
                            <th>{t('ten.th.sub')}</th>
                            <th>{t('c.status')}</th>
                            <th>{t('c.actions')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tenants.map(tenant => {
                            const sub = getSub(tenant.id);
                            return (
                                <tr key={tenant.id}>
                                    <td>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <Building2 size={16} style={{ color: 'var(--color-text-muted)' }} />
                                            <span style={{ fontWeight: 600 }}>{tenant.company_name}</span>
                                        </span>
                                    </td>
                                    <td>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <Mail size={14} style={{ color: 'var(--color-text-muted)' }} />
                                            {tenant.owner_email}
                                        </span>
                                    </td>
                                    <td><span className={`status-badge ${getPlanBadge(sub?.plan_type)}`}>{sub?.plan_type?.toUpperCase() || '—'}</span></td>
                                    <td className="price">{`$${sub?.monthly_price || 0}`}{t('an.perMonthShort')}</td>
                                    <td><span className={`status-badge ${sub?.status === 'active' ? 'completed' : 'cancelled'}`}>{sub ? t(`sub.${sub.status}` as MessageKey) : '—'}</span></td>
                                    <td><span className={`status-badge ${tenant.status === 'active' ? 'completed' : 'cancelled'}`}>{tenant.status === 'active' ? t('tenant.active') : tenant.status === 'suspended' ? t('tenant.suspended') : t('tenant.inactive')}</span></td>
                                    <td>
                                        <div className="action-btns">
                                            {can('staff:update') && <button className="action-btn edit" onClick={() => handleEdit(tenant)}><Pencil size={16} /></button>}
                                            {tenant.status === 'active' ? (
                                                <button className="action-btn delete" onClick={() => handleSuspend(tenant.id)} title={t('ten.suspend')}><Ban size={16} /></button>
                                            ) : (
                                                <button className="action-btn edit" onClick={() => handleActivate(tenant.id)} title={t('ten.activate')}><CheckCircle size={16} /></button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                        {tenants.length === 0 && (
                            <tr><td colSpan={7} className="admin-empty">{t('ten.none')}</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="admin-modal" onClick={e => e.stopPropagation()}>
                        <div className="admin-modal-header">
                            <h3>{editing ? t('ten.editTitle') : t('ten.addTitle')}</h3>
                            <button className="close-btn" onClick={() => setShowModal(false)}><X size={20} /></button>
                        </div>
                        <div className="admin-modal-body">
                            <div className="form-group">
                                <label>{t('ten.f.company')}</label>
                                <input type="text" value={formData.company_name} onChange={e => setFormData({ ...formData, company_name: e.target.value })} placeholder={t('ten.f.companyPh')} />
                            </div>
                            <div className="form-group">
                                <label>{t('ten.f.owner')}</label>
                                <input type="email" value={formData.owner_email} onChange={e => setFormData({ ...formData, owner_email: e.target.value })} placeholder="owner@example.com" />
                            </div>
                            <div className="form-group">
                                <label>{t('c.status')}</label>
                                <select value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value as Tenant['status'] })}>
                                    <option value="active">{t('tenant.active')}</option>
                                    <option value="suspended">{t('tenant.suspended')}</option>
                                </select>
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

export default TenantsPanel;
