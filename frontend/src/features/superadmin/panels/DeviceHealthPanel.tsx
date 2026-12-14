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
import { MonitorSmartphone, Monitor, Printer, ChefHat, CheckCircle2, AlertTriangle, WifiOff } from 'lucide-react';
import { mockService } from '@/services/mock';
import type { BranchDevice, Branch, DeviceType } from '@/core/types';

// ==================== Helpers ====================
const deviceTypeInfo: Record<DeviceType, { label: string; icon: React.ReactNode }> = {
    pos_terminal: { label: 'POS Terminal', icon: <Monitor size={16} /> },
    receipt_printer: { label: 'Receipt Printer', icon: <Printer size={16} /> },
    kitchen_printer: { label: 'Kitchen Printer', icon: <Printer size={16} /> },
    kitchen_display: { label: 'Kitchen Display', icon: <ChefHat size={16} /> },
};

function getStatusBadge(status: BranchDevice['health_status']) {
    const map = { good: 'completed', warning: 'reserved', critical: 'cancelled', offline: 'pending' };
    const labelMap = { good: '🟢 Online', warning: '🟡 Warning', critical: '🔴 Error', offline: '⚫ Offline' };
    return <span className={`status-badge ${map[status]}`}>{labelMap[status]}</span>;
}

function timeAgo(isoDate: string): string {
    const diff = Date.now() - new Date(isoDate).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
}

// ==================== Types ====================
interface DeviceHealthPanelProps {
    branchId?: string;
    permissions?: string[];
}

// ==================== DeviceHealthPanel ====================
/**
 * Memantau perangkat yang terpasang di tiap cabang: mesin kasir (POS),
 * printer struk, printer dapur, dan layar dapur.
 */
function DeviceHealthPanel({ branchId, permissions = [] }: DeviceHealthPanelProps) {
    const can = (perm: string) => permissions.length === 0 || permissions.includes(perm);
    void can; // Disiapkan untuk aksi tambah/ubah perangkat di masa depan

    const [branches] = useState<Branch[]>(mockService.getBranches());
    const [selectedBranch, setSelectedBranch] = useState(branchId || branches[0]?.id || '');

    const devices: BranchDevice[] = selectedBranch ? mockService.getDevicesByBranch(selectedBranch) : mockService.getDevices();
    const branchName = (id: string) => branches.find(b => b.id === id)?.name ?? id;

    const online = devices.filter(d => d.health_status === 'good').length;
    const warning = devices.filter(d => d.health_status === 'warning').length;
    const problem = devices.filter(d => d.health_status === 'critical' || d.health_status === 'offline').length;

    return (
        <div className="admin-panel">
            <div className="admin-page-header">
                <div>
                    <h2>Branch Devices</h2>
                    <p>Monitor cashier and kitchen devices (POS terminals, printers, kitchen displays) in each branch</p>
                </div>
                {!branchId && (
                    <select className="admin-select" value={selectedBranch} onChange={e => setSelectedBranch(e.target.value)}>
                        <option value="">All Branches</option>
                        {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                )}
            </div>

            {/* Summary Cards */}
            <div className="stat-cards-grid">
                <div className="admin-stat-card" style={{ borderLeft: '4px solid #3b82f6' }}>
                    <div className="stat-content"><span className="stat-label">Total Devices</span><span className="stat-value"><MonitorSmartphone size={20} /> {devices.length}</span></div>
                </div>
                <div className="admin-stat-card" style={{ borderLeft: '4px solid #10b981' }}>
                    <div className="stat-content"><span className="stat-label">🟢 Online</span><span className="stat-value"><CheckCircle2 size={20} /> {online}</span></div>
                </div>
                <div className="admin-stat-card" style={{ borderLeft: '4px solid #f59e0b' }}>
                    <div className="stat-content"><span className="stat-label">🟡 Warning</span><span className="stat-value">{warning}</span></div>
                </div>
                <div className="admin-stat-card" style={{ borderLeft: '4px solid #ef4444' }}>
                    <div className="stat-content"><span className="stat-label">🔴 Error / ⚫ Offline</span><span className="stat-value">{problem}</span></div>
                </div>
            </div>

            {/* Alerts */}
            {(problem > 0 || warning > 0) && (
                <div style={{ margin: '16px 0', padding: '12px 16px', backgroundColor: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', color: '#ef4444', fontSize: '14px' }}>
                    <AlertTriangle size={18} />
                    <strong>{problem + warning} device(s)</strong> need attention — see the Issue column below.
                </div>
            )}

            {/* Device Table */}
            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Device</th>
                            <th>Type</th>
                            <th>Branch</th>
                            <th>IP Address</th>
                            <th>Version</th>
                            <th>Status</th>
                            <th>Issue</th>
                            <th>Last Seen</th>
                        </tr>
                    </thead>
                    <tbody>
                        {devices.map(d => (
                            <tr key={d.id}>
                                <td>
                                    <span style={{ fontWeight: 600 }}>{d.name}</span>
                                    <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{d.id}</div>
                                </td>
                                <td>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        {deviceTypeInfo[d.device_type].icon}
                                        {deviceTypeInfo[d.device_type].label}
                                    </span>
                                </td>
                                <td>{branchName(d.branch_id)}</td>
                                <td><span style={{ fontFamily: 'monospace', fontSize: '12px', color: 'var(--color-text-secondary)' }}>{d.ip_address}</span></td>
                                <td><span style={{ fontFamily: 'monospace' }}>{d.firmware_version}</span></td>
                                <td>{getStatusBadge(d.health_status)}</td>
                                <td>
                                    {d.issue ? (
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: d.health_status === 'warning' ? '#f59e0b' : '#ef4444', fontSize: '13px' }}>
                                            {d.health_status === 'offline' ? <WifiOff size={14} /> : <AlertTriangle size={14} />}
                                            {d.issue}
                                        </span>
                                    ) : (
                                        <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>—</span>
                                    )}
                                </td>
                                <td><span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>{timeAgo(d.last_seen)}</span></td>
                            </tr>
                        ))}
                        {devices.length === 0 && (
                            <tr><td colSpan={8} className="admin-empty">No devices found for this branch</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default DeviceHealthPanel;
