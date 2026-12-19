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

import { MonitorSmartphone, Monitor, Printer, CheckCircle2, AlertTriangle, WifiOff } from 'lucide-react';
import { mockService } from '@/services/mock';
import type { Device, DeviceType } from '@/core/types';
import { t, tr } from '@/i18n';

// ==================== Helpers ====================
const deviceTypeInfo: Record<DeviceType, { labelKey: 'dev.type.pos' | 'dev.type.printer'; icon: React.ReactNode }> = {
    pos_terminal: { labelKey: 'dev.type.pos', icon: <Monitor size={16} /> },
    receipt_printer: { labelKey: 'dev.type.printer', icon: <Printer size={16} /> },
};

function getStatusBadge(status: Device['health_status']) {
    const map = { good: 'completed', warning: 'reserved', critical: 'cancelled', offline: 'pending' };
    const labelMap = {
        good: `🟢 ${t('dev.badge.good')}`,
        warning: `🟡 ${t('dev.badge.warning')}`,
        critical: `🔴 ${t('dev.badge.critical')}`,
        offline: `⚫ ${t('dev.badge.offline')}`,
    };
    return <span className={`status-badge ${map[status]}`}>{labelMap[status]}</span>;
}

function timeAgo(isoDate: string): string {
    const diff = Date.now() - new Date(isoDate).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return t('ago.now');
    if (mins < 60) return t('ago.m', { n: mins });
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return t('ago.h', { n: hrs });
    return t('ago.d', { n: Math.floor(hrs / 24) });
}

// ==================== Types ====================
interface DeviceHealthPanelProps {
    permissions?: string[];
}

// ==================== DeviceHealthPanel ====================
/**
 * Memantau perangkat kasir: mesin kasir (POS) dan printer struk.
 */
function DeviceHealthPanel({ permissions = [] }: DeviceHealthPanelProps) {
    const can = (perm: string) => permissions.length === 0 || permissions.includes(perm);
    void can; // Disiapkan untuk aksi tambah/ubah perangkat di masa depan

    const devices: Device[] = mockService.getDevices();

    const online = devices.filter(d => d.health_status === 'good').length;
    const warning = devices.filter(d => d.health_status === 'warning').length;
    const problem = devices.filter(d => d.health_status === 'critical' || d.health_status === 'offline').length;

    return (
        <div className="admin-panel">
            <div className="admin-page-header">
                <div>
                    <h2>{t('dev.title')}</h2>
                    <p>{t('dev.subtitle')}</p>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="stat-cards-grid">
                <div className="admin-stat-card" style={{ borderLeft: '4px solid #3b82f6' }}>
                    <div className="stat-content"><span className="stat-label">{t('dev.total')}</span><span className="stat-value"><MonitorSmartphone size={20} /> {devices.length}</span></div>
                </div>
                <div className="admin-stat-card" style={{ borderLeft: '4px solid #10b981' }}>
                    <div className="stat-content"><span className="stat-label">🟢 {t('dev.online')}</span><span className="stat-value"><CheckCircle2 size={20} /> {online}</span></div>
                </div>
                <div className="admin-stat-card" style={{ borderLeft: '4px solid #f59e0b' }}>
                    <div className="stat-content"><span className="stat-label">🟡 {t('dev.warning')}</span><span className="stat-value">{warning}</span></div>
                </div>
                <div className="admin-stat-card" style={{ borderLeft: '4px solid #ef4444' }}>
                    <div className="stat-content"><span className="stat-label">🔴 {t('dev.problem')}</span><span className="stat-value">{problem}</span></div>
                </div>
            </div>

            {/* Alerts */}
            {(problem > 0 || warning > 0) && (
                <div style={{ margin: '16px 0', padding: '12px 16px', backgroundColor: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', color: '#ef4444', fontSize: '14px' }}>
                    <AlertTriangle size={18} />
                    <span>{t('dev.attention', { n: problem + warning })}</span>
                </div>
            )}

            {/* Device Table */}
            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>{t('dev.th.device')}</th>
                            <th>{t('dev.th.type')}</th>
                            <th>{t('dev.th.ip')}</th>
                            <th>{t('dev.th.version')}</th>
                            <th>{t('dev.th.status')}</th>
                            <th>{t('dev.th.issue')}</th>
                            <th>{t('dev.th.seen')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {devices.map(d => (
                            <tr key={d.id}>
                                <td>
                                    <span style={{ fontWeight: 600 }}>{tr(d.name)}</span>
                                    <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{d.id}</div>
                                </td>
                                <td>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        {deviceTypeInfo[d.device_type].icon}
                                        {t(deviceTypeInfo[d.device_type].labelKey)}
                                    </span>
                                </td>
                                <td><span style={{ fontFamily: 'monospace', fontSize: '12px', color: 'var(--color-text-secondary)' }}>{d.ip_address}</span></td>
                                <td><span style={{ fontFamily: 'monospace' }}>{d.firmware_version}</span></td>
                                <td>{getStatusBadge(d.health_status)}</td>
                                <td>
                                    {d.issue ? (
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: d.health_status === 'warning' ? '#f59e0b' : '#ef4444', fontSize: '13px' }}>
                                            {d.health_status === 'offline' ? <WifiOff size={14} /> : <AlertTriangle size={14} />}
                                            {tr(d.issue)}
                                        </span>
                                    ) : (
                                        <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>—</span>
                                    )}
                                </td>
                                <td><span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>{timeAgo(d.last_seen)}</span></td>
                            </tr>
                        ))}
                        {devices.length === 0 && (
                            <tr><td colSpan={7} className="admin-empty">{t('dev.none')}</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default DeviceHealthPanel;
