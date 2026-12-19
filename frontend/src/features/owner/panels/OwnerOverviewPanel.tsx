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
    TrendingUp,
    Users,
    ShoppingBag,
    PieChart,
    Cpu,
    UtensilsCrossed,
} from 'lucide-react';
import { mockService } from '@/services/mock';
import type { Order, Booking } from '@/core/types';
import { t, locale } from '@/i18n';

function OwnerOverviewPanel() {
    const [stats, setStats] = useState({
        totalRevenue: 0,
        totalOrders: 0,
        totalMenuItems: 0,
        totalUsers: 0,
        totalDevices: 0,
        avgOrderValue: 0,
        profitMargin: 23.5,
        revenueGrowth: 15.2,
    });

    useEffect(() => {
        const orders = mockService.getOrders() as Order[];
        const bookings = mockService.getBookings() as Booking[];
        const users = mockService.getUsers();
        let devices: { id: string }[] = [];
        try { devices = mockService.getDevices(); } catch { /* */ }

        const paidOrders = [...orders, ...bookings].filter(o =>
            (o as Order).payment_status === 'paid' || (o as Order).payment_status === 'completed'
        );
        const totalRevenue = paidOrders.reduce((sum, o) => sum + (o.total || 0), 0);

        setStats({
            totalRevenue,
            totalOrders: orders.length + bookings.length,
            totalMenuItems: mockService.getProducts().length,
            totalUsers: users.length,
            totalDevices: devices.length,
            avgOrderValue: paidOrders.length > 0 ? totalRevenue / paidOrders.length : 0,
            profitMargin: 23.5,
            revenueGrowth: 15.2,
        });
    }, []);

    const formatCurrency = (v: number) => 'Rp ' + v.toLocaleString(locale());

    return (
        <div className="admin-panel">
            <div className="admin-page-header">
                <div>
                    <h2>{t('own.title')}</h2>
                    <p>{t('own.subtitle')}</p>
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
                        <span className="revenue-sub-label">{t('own.profit')}</span>
                        <span className="revenue-sub-value">{stats.profitMargin}%</span>
                    </div>
                    <div className="revenue-sub-card">
                        <span className="revenue-sub-label">{t('own.avgOrder')}</span>
                        <span className="revenue-sub-value">{formatCurrency(Math.round(stats.avgOrderValue))}</span>
                    </div>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="dashboard-section">
                <div className="dashboard-section-header">
                    <PieChart size={18} />
                    <h3>{t('own.metrics')}</h3>
                </div>
                <div className="kpi-grid">
                    <div className="admin-stat-card">
                        <div className="stat-icon-wrapper"><UtensilsCrossed size={20} /></div>
                        <div className="stat-info">
                            <span className="stat-label">{t('own.menuItems')}</span>
                            <span className="stat-value">{stats.totalMenuItems}</span>
                            <span className="stat-subtitle">{t('own.allAvailable')}</span>
                        </div>
                    </div>
                    <div className="admin-stat-card">
                        <div className="stat-icon-wrapper"><ShoppingBag size={20} /></div>
                        <div className="stat-info">
                            <span className="stat-label">{t('own.totalOrders')}</span>
                            <span className="stat-value">{stats.totalOrders}</span>
                            <span className="stat-subtitle">{t('own.growth')}</span>
                        </div>
                    </div>
                    <div className="admin-stat-card">
                        <div className="stat-icon-wrapper"><Users size={20} /></div>
                        <div className="stat-info">
                            <span className="stat-label">{t('own.totalStaff')}</span>
                            <span className="stat-value">{stats.totalUsers}</span>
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
        </div>
    );
}

export default OwnerOverviewPanel;
