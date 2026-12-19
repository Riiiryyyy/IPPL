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

import { useState, useEffect } from 'react';
import {
    DollarSign,
    ShoppingBag,
    Users,
    TrendingUp,
    Armchair,
    Ticket,
    BarChart3,
    Cpu,
} from 'lucide-react';
import { mockService } from '@/services/mock';
import type { Order, Booking } from '@/core/types';
import { t, locale } from '@/i18n';

function ManagerOverviewPanel() {
    const [stats, setStats] = useState({
        totalRevenue: 0,
        totalOrders: 0,
        totalUsers: 0,
        totalTables: 0,
        availableTables: 0,
        totalVouchers: 0,
        totalDevices: 0,
        avgOrderValue: 0,
        revenueGrowth: 8.5,
    });

    useEffect(() => {
        const orders = mockService.getOrders() as Order[];
        const bookings = mockService.getBookings() as Booking[];
        const users = mockService.getUsers();
        const tables = mockService.getTables();
        const vouchers = mockService.getVouchers();
        let devices: { id: string }[] = [];
        try { devices = mockService.getDevices(); } catch { /* no devices */ }

        const paidOrders = [...orders, ...bookings].filter(o =>
            (o as Order).payment_status === 'paid' || (o as Order).payment_status === 'completed'
        );
        const totalRevenue = paidOrders.reduce((sum, o) => sum + (o.total || 0), 0);

        setStats({
            totalRevenue,
            totalOrders: orders.length + bookings.length,
            totalUsers: users.length,
            totalTables: tables.length,
            availableTables: tables.filter(tb => tb.status === 'available').length,
            totalVouchers: vouchers.length,
            totalDevices: devices.length,
            avgOrderValue: paidOrders.length > 0 ? totalRevenue / paidOrders.length : 0,
            revenueGrowth: 8.5,
        });
    }, []);

    const formatCurrency = (v: number) => 'Rp ' + v.toLocaleString(locale());

    return (
        <div className="admin-panel">
            <div className="admin-page-header">
                <div>
                    <h2>{t('mgr.title')}</h2>
                    <p>{t('mgr.subtitle')}</p>
                </div>
            </div>

            {/* Revenue Hero */}
            <div className="revenue-summary-row">
                <div className="revenue-main-card">
                    <div className="revenue-icon-circle">
                        <DollarSign size={24} />
                    </div>
                    <div className="revenue-main-info">
                        <span className="revenue-main-label">{t('own.totalRevenue')}</span>
                        <span className="revenue-main-value">{formatCurrency(stats.totalRevenue)}</span>
                    </div>
                    <div className="growth-indicator positive">
                        <TrendingUp size={14} />
                        +{stats.revenueGrowth}%
                    </div>
                </div>
                <div className="revenue-sub-cards">
                    <div className="revenue-sub-card">
                        <span className="revenue-sub-label">{t('mgr.avgOrderValue')}</span>
                        <span className="revenue-sub-value">{formatCurrency(Math.round(stats.avgOrderValue))}</span>
                    </div>
                    <div className="revenue-sub-card">
                        <span className="revenue-sub-label">{t('mgr.transactions')}</span>
                        <span className="revenue-sub-value">{stats.totalOrders}</span>
                    </div>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="dashboard-section">
                <div className="dashboard-section-header">
                    <BarChart3 size={18} />
                    <h3>{t('mgr.kpis')}</h3>
                </div>
                <div className="kpi-grid">
                    <div className="admin-stat-card">
                        <div className="stat-icon-wrapper"><ShoppingBag size={20} /></div>
                        <div className="stat-info">
                            <span className="stat-label">{t('own.totalOrders')}</span>
                            <span className="stat-value">{stats.totalOrders}</span>
                            <span className="stat-subtitle">{t('mgr.today')}</span>
                        </div>
                    </div>
                    <div className="admin-stat-card">
                        <div className="stat-icon-wrapper"><Users size={20} /></div>
                        <div className="stat-info">
                            <span className="stat-label">{t('mgr.staff')}</span>
                            <span className="stat-value">{stats.totalUsers}</span>
                        </div>
                    </div>
                    <div className="admin-stat-card">
                        <div className="stat-icon-wrapper"><Armchair size={20} /></div>
                        <div className="stat-info">
                            <span className="stat-label">{t('mgr.tablesAvail')}</span>
                            <span className="stat-value">{stats.availableTables}/{stats.totalTables}</span>
                        </div>
                    </div>
                    <div className="admin-stat-card">
                        <div className="stat-icon-wrapper"><Ticket size={20} /></div>
                        <div className="stat-info">
                            <span className="stat-label">{t('mgr.vouchers')}</span>
                            <span className="stat-value">{stats.totalVouchers}</span>
                        </div>
                    </div>
                    <div className="admin-stat-card">
                        <div className="stat-icon-wrapper"><Cpu size={20} /></div>
                        <div className="stat-info">
                            <span className="stat-label">{t('own.devices')}</span>
                            <span className="stat-value">{stats.totalDevices}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="dashboard-section">
                <div className="dashboard-section-header">
                    <h3>{t('mgr.quick')}</h3>
                </div>
                <div className="quick-actions-grid">
                    <div className="quick-action-card">
                        <div className="stat-icon-wrapper"><ShoppingBag size={20} /></div>
                        <div className="quick-action-text">
                            <span className="quick-action-title">{t('mgr.q.orders')}</span>
                            <span className="quick-action-desc">{t('mgr.q.ordersD')}</span>
                        </div>
                    </div>
                    <div className="quick-action-card">
                        <div className="stat-icon-wrapper"><Ticket size={20} /></div>
                        <div className="quick-action-text">
                            <span className="quick-action-title">{t('mgr.q.vouchers')}</span>
                            <span className="quick-action-desc">{t('mgr.q.vouchersD')}</span>
                        </div>
                    </div>
                    <div className="quick-action-card">
                        <div className="stat-icon-wrapper"><BarChart3 size={20} /></div>
                        <div className="quick-action-text">
                            <span className="quick-action-title">{t('mgr.q.analytics')}</span>
                            <span className="quick-action-desc">{t('mgr.q.analyticsD')}</span>
                        </div>
                    </div>
                    <div className="quick-action-card">
                        <div className="stat-icon-wrapper"><Cpu size={20} /></div>
                        <div className="quick-action-text">
                            <span className="quick-action-title">{t('mgr.q.devices')}</span>
                            <span className="quick-action-desc">{t('mgr.q.devicesD')}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ManagerOverviewPanel;
