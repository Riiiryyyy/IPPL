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
    DollarSign, Building2, Cpu, AlertTriangle, TrendingUp, Users,
    Wifi, WifiOff, Server, Activity, HardDrive, Clock, Zap,
    ShoppingBag, BarChart3, Shield, ArrowUpRight, ArrowDownRight,
} from 'lucide-react';
import { mockService } from '@/services/mock';
import type { Tenant, Subscription, Device } from '@/core/types';
import { t, locale } from '@/i18n';

// ==================== Types ====================
interface StatCardProps {
    icon: React.ReactNode;
    label: string;
    value: string | number;
    subtitle?: string;
    color: string;
    trend?: { value: string; up: boolean };
}

// ==================== StatCard ====================
function StatCard({ icon, label, value, subtitle, color, trend }: StatCardProps) {
    return (
        <div className="admin-stat-card" style={{ borderLeft: `4px solid ${color}` }}>
            <div className="stat-icon" style={{ color }}>{icon}</div>
            <div className="stat-content">
                <span className="stat-label">{label}</span>
                <span className="stat-value">{value}</span>
                {subtitle && <span className="stat-subtitle">{subtitle}</span>}
                {trend && (
                    <span className="stat-trend" style={{ color: trend.up ? '#10b981' : '#ef4444', display: 'flex', alignItems: 'center', gap: '2px', fontSize: '12px', marginTop: '4px' }}>
                        {trend.up ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                        {trend.value}
                    </span>
                )}
            </div>
        </div>
    );
}

// ==================== Section Header ====================
function SectionHeader({ icon, title, subtitle }: { icon: React.ReactNode; title: string; subtitle: string }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '28px', marginBottom: '14px' }}>
            <span style={{ color: 'var(--color-text-muted)' }}>{icon}</span>
            <div>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--color-text-primary)' }}>{title}</h3>
                <p style={{ margin: 0, fontSize: '12px', color: 'var(--color-text-muted)' }}>{subtitle}</p>
            </div>
        </div>
    );
}

// ==================== Progress Bar ====================
function ProgressBar({ value, max, color, label }: { value: number; max: number; color: string; label: string }) {
    const pct = Math.min((value / max) * 100, 100);
    return (
        <div style={{ marginBottom: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                <span style={{ color: 'var(--color-text-secondary)' }}>{label}</span>
                <span style={{ fontWeight: 600, color }}>{pct.toFixed(1)}%</span>
            </div>
            <div style={{ height: '8px', borderRadius: '4px', backgroundColor: 'var(--color-bg-secondary)', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${pct}%`, borderRadius: '4px', backgroundColor: color, transition: 'width 0.6s ease' }} />
            </div>
        </div>
    );
}

// ==================== GlobalOverviewPanel ====================
function GlobalOverviewPanel() {
    const [tenants] = useState<Tenant[]>(mockService.getTenants());
    const [subscriptions] = useState<Subscription[]>(mockService.getSubscriptions());
    const [devices] = useState<Device[]>(mockService.getDevices());
    const [users] = useState(mockService.getUsers());
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // ── Revenue Calculations ──
    const activeSubs = subscriptions.filter(s => s.status === 'active');
    const monthlyRevenue = activeSubs.reduce((sum, s) => sum + s.monthly_price, 0);
    const annualRevenue = monthlyRevenue * 12;
    const hardwareRevenue = devices.length * 35; // $35 avg per device sold
    const totalRevenue = annualRevenue + hardwareRevenue;

    // ── Tenant Stats ──
    const activeTenants = tenants.filter(t => t.status === 'active').length;
    const suspendedTenants = tenants.filter(t => t.status === 'suspended').length;

    // ── Plan Breakdown ──
    const basicCount = activeSubs.filter(s => s.plan_type === 'basic').length;
    const proCount = activeSubs.filter(s => s.plan_type === 'pro').length;
    const enterpriseCount = activeSubs.filter(s => s.plan_type === 'enterprise').length;

    // ── Device Stats ──
    const totalDevices = devices.length;
    const onlineDevices = devices.filter(d => d.health_status !== 'offline').length;
    const goodDevices = devices.filter(d => d.health_status === 'good').length;
    const warningDevices = devices.filter(d => d.health_status === 'warning').length;
    const criticalDevices = devices.filter(d => d.health_status === 'critical').length;
    const offlineDevices = devices.filter(d => d.health_status === 'offline').length;
    const posTerminals = devices.filter(d => d.device_type === 'pos_terminal').length;
    const printers = devices.filter(d => d.device_type === 'receipt_printer').length;

    // ── Mock Server Metrics ──
    const serverMetrics = {
        cpuUsage: 34.2,
        memoryUsage: 58.7,
        diskUsage: 41.3,
        uptime: '99.97%',
        uptimeDays: 127,
        responseTime: 42,
        requestsPerMin: 1247,
        activeConnections: 89,
        mqttConnections: totalDevices - offlineDevices,
        dbConnections: 24,
        kafkaLag: 3,
        redisHitRate: 97.4,
        sslValid: true,
        sslExpiry: '2027-01-15',
        lastDeployment: '2026-03-10T08:30:00Z',
        javaVersion: '21.0.2',
        springBootVersion: '3.2.4',
    };

    return (
        <div className="admin-panel">
            <div className="admin-page-header">
                <div>
                    <h2>{t('gov.title')}</h2>
                    <p>{t('gov.subtitle')}</p>
                </div>
                <div style={{ textAlign: 'right', fontSize: '13px', color: 'var(--color-text-muted)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'flex-end' }}>
                        <Clock size={14} />
                        {currentTime.toLocaleTimeString(locale())}
                    </div>
                    <div style={{ marginTop: '2px', fontSize: '11px' }}>{currentTime.toLocaleDateString(locale(), { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
                </div>
            </div>

            {/* ══════════════════════════════════════════════════════════ */}
            {/* SECTION 1: REVENUE & FINANCIAL */}
            {/* ══════════════════════════════════════════════════════════ */}
            <SectionHeader icon={<DollarSign size={20} />} title={t('gov.rev.title')} subtitle={t('gov.rev.sub')} />

            <div className="stat-cards-grid">
                <StatCard
                    icon={<DollarSign size={24} />}
                    label={t('gov.monthly')}
                    value={`$${monthlyRevenue.toLocaleString(locale())}`}
                    subtitle={t('gov.activeSubs', { n: activeSubs.length })}
                    color="#10b981"
                    trend={{ value: t('gov.trendMonth'), up: true }}
                />
                <StatCard
                    icon={<TrendingUp size={24} />}
                    label={t('gov.arr')}
                    value={`$${annualRevenue.toLocaleString(locale())}`}
                    subtitle={t('gov.arrSub')}
                    color="#6366f1"
                    trend={{ value: t('gov.trendYoy'), up: true }}
                />
                <StatCard
                    icon={<Cpu size={24} />}
                    label={t('gov.hw')}
                    value={`$${hardwareRevenue.toLocaleString(locale())}`}
                    subtitle={t('gov.hwSub', { n: totalDevices })}
                    color="#f59e0b"
                />
                <StatCard
                    icon={<BarChart3 size={24} />}
                    label={t('gov.total')}
                    value={`$${totalRevenue.toLocaleString(locale())}`}
                    subtitle={t('gov.totalSub')}
                    color="#3b82f6"
                    trend={{ value: t('gov.trendGrowth'), up: true }}
                />
            </div>

            {/* Plan Breakdown */}
            <div className="admin-table-container" style={{ marginTop: '16px' }}>
                <h3 style={{ padding: '14px 20px 6px', margin: 0, fontSize: '14px', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                    {t('gov.planDist')}
                </h3>
                <div style={{ padding: '8px 20px 16px', display: 'flex', gap: '16px' }}>
                    <div style={{ flex: 1, padding: '12px 16px', borderRadius: '8px', backgroundColor: 'rgba(99, 102, 241, 0.06)', border: '1px solid rgba(99, 102, 241, 0.15)' }}>
                        <div style={{ fontSize: '11px', fontWeight: 600, color: '#6366f1', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{t('plan.basic')}</div>
                        <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-text-primary)' }}>{basicCount}</div>
                        <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{t('gov.perMonth', { n: basicCount * 29 })}</div>
                    </div>
                    <div style={{ flex: 1, padding: '12px 16px', borderRadius: '8px', backgroundColor: 'rgba(16, 185, 129, 0.06)', border: '1px solid rgba(16, 185, 129, 0.15)' }}>
                        <div style={{ fontSize: '11px', fontWeight: 600, color: '#10b981', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{t('plan.pro')}</div>
                        <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-text-primary)' }}>{proCount}</div>
                        <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{t('gov.perMonth', { n: proCount * 79 })}</div>
                    </div>
                    <div style={{ flex: 1, padding: '12px 16px', borderRadius: '8px', backgroundColor: 'rgba(245, 158, 11, 0.06)', border: '1px solid rgba(245, 158, 11, 0.15)' }}>
                        <div style={{ fontSize: '11px', fontWeight: 600, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{t('plan.enterprise')}</div>
                        <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-text-primary)' }}>{enterpriseCount}</div>
                        <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{t('gov.perMonth', { n: enterpriseCount * 199 })}</div>
                    </div>
                </div>
            </div>

            {/* ══════════════════════════════════════════════════════════ */}
            {/* SECTION 2: TENANT & USER STATS */}
            {/* ══════════════════════════════════════════════════════════ */}
            <SectionHeader icon={<Building2 size={20} />} title={t('gov.tu.title')} subtitle={t('gov.tu.sub')} />

            <div className="stat-cards-grid">
                <StatCard
                    icon={<Building2 size={24} />}
                    label={t('gov.activeTenants')}
                    value={activeTenants}
                    subtitle={suspendedTenants > 0 ? t('gov.suspendedN', { n: suspendedTenants }) : t('gov.allActive')}
                    color="#6366f1"
                    trend={{ value: t('gov.trendTenants'), up: true }}
                />
                <StatCard
                    icon={<Users size={24} />}
                    label={t('gov.totalUsers')}
                    value={users.length}
                    subtitle={t('gov.acrossTenants')}
                    color="#8b5cf6"
                />
                <StatCard
                    icon={<ShoppingBag size={24} />}
                    label={t('gov.ordersToday')}
                    value={(1247).toLocaleString(locale())}
                    subtitle={t('gov.acrossTenants')}
                    color="#ec4899"
                    trend={{ value: t('gov.trendOrders'), up: true }}
                />
                <StatCard
                    icon={<Zap size={24} />}
                    label={t('gov.avgOrders')}
                    value="156"
                    subtitle={t('gov.avgOrdersSub')}
                    color="#14b8a6"
                />
            </div>

            {/* ══════════════════════════════════════════════════════════ */}
            {/* SECTION 3: BRANCH DEVICES */}
            {/* ══════════════════════════════════════════════════════════ */}
            <SectionHeader icon={<Cpu size={20} />} title={t('gov.dev.title')} subtitle={t('gov.dev.sub')} />

            <div className="stat-cards-grid">
                <StatCard
                    icon={<Cpu size={24} />}
                    label={t('gov.totalDevices')}
                    value={totalDevices}
                    subtitle={t('gov.onlineOffline', { on: onlineDevices, off: offlineDevices })}
                    color="#3b82f6"
                />
                <StatCard
                    icon={<Wifi size={24} />}
                    label={t('gov.onlineRate')}
                    value={`${totalDevices > 0 ? ((onlineDevices / totalDevices) * 100).toFixed(1) : 0}%`}
                    subtitle={t('gov.connectedN', { n: onlineDevices })}
                    color="#10b981"
                />
                <StatCard
                    icon={<Cpu size={24} />}
                    label={t('gov.pos')}
                    value={posTerminals}
                    subtitle={t('gov.printersN', { n: printers })}
                    color="#6366f1"
                />
                <StatCard
                    icon={<AlertTriangle size={24} />}
                    label={t('gov.alerts')}
                    value={warningDevices + criticalDevices + offlineDevices}
                    subtitle={t('gov.alertsSub', { w: warningDevices, c: criticalDevices, o: offlineDevices })}
                    color={criticalDevices > 0 ? '#ef4444' : warningDevices > 0 ? '#f59e0b' : '#10b981'}
                />
            </div>

            {/* Device Status Breakdown Table */}
            <div className="admin-table-container" style={{ marginTop: '12px' }}>
                <h3 style={{ padding: '14px 20px 6px', margin: 0, fontSize: '14px', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                    {t('gov.statusBreakdown')}
                </h3>
                <div style={{ padding: '8px 20px 16px', display: 'flex', gap: '12px' }}>
                    <div style={{ flex: 1, padding: '10px 14px', borderRadius: '8px', backgroundColor: 'rgba(16, 185, 129, 0.06)', border: '1px solid rgba(16, 185, 129, 0.12)', textAlign: 'center' }}>
                        <div style={{ fontSize: '20px', fontWeight: 700, color: '#10b981' }}>{goodDevices}</div>
                        <div style={{ fontSize: '11px', color: '#10b981', fontWeight: 600 }}>🟢 {t('status.good')}</div>
                    </div>
                    <div style={{ flex: 1, padding: '10px 14px', borderRadius: '8px', backgroundColor: 'rgba(245, 158, 11, 0.06)', border: '1px solid rgba(245, 158, 11, 0.12)', textAlign: 'center' }}>
                        <div style={{ fontSize: '20px', fontWeight: 700, color: '#f59e0b' }}>{warningDevices}</div>
                        <div style={{ fontSize: '11px', color: '#f59e0b', fontWeight: 600 }}>🟡 {t('status.warning')}</div>
                    </div>
                    <div style={{ flex: 1, padding: '10px 14px', borderRadius: '8px', backgroundColor: 'rgba(239, 68, 68, 0.06)', border: '1px solid rgba(239, 68, 68, 0.12)', textAlign: 'center' }}>
                        <div style={{ fontSize: '20px', fontWeight: 700, color: '#ef4444' }}>{criticalDevices}</div>
                        <div style={{ fontSize: '11px', color: '#ef4444', fontWeight: 600 }}>🔴 {t('status.critical')}</div>
                    </div>
                    <div style={{ flex: 1, padding: '10px 14px', borderRadius: '8px', backgroundColor: 'rgba(100, 116, 139, 0.06)', border: '1px solid rgba(100, 116, 139, 0.12)', textAlign: 'center' }}>
                        <div style={{ fontSize: '20px', fontWeight: 700, color: '#64748b' }}>{offlineDevices}</div>
                        <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>⚫ {t('status.offline')}</div>
                    </div>
                </div>
            </div>

            {/* ══════════════════════════════════════════════════════════ */}
            {/* SECTION 4: SERVER & INFRASTRUCTURE */}
            {/* ══════════════════════════════════════════════════════════ */}
            <SectionHeader icon={<Server size={20} />} title={t('gov.srv.title')} subtitle={t('gov.srv.sub')} />

            <div className="stat-cards-grid">
                <StatCard
                    icon={<Activity size={24} />}
                    label={t('gov.uptime')}
                    value={serverMetrics.uptime}
                    subtitle={t('gov.uptimeDays', { n: serverMetrics.uptimeDays })}
                    color="#10b981"
                />
                <StatCard
                    icon={<Zap size={24} />}
                    label={t('gov.resp')}
                    value={`${serverMetrics.responseTime}ms`}
                    subtitle={`${serverMetrics.requestsPerMin.toLocaleString(locale())} req/min`}
                    color="#3b82f6"
                    trend={{ value: t('gov.trendResp'), up: true }}
                />
                <StatCard
                    icon={<Server size={24} />}
                    label={t('gov.conn')}
                    value={serverMetrics.activeConnections}
                    subtitle={t('common.mqtt', { m: serverMetrics.mqttConnections, d: serverMetrics.dbConnections })}
                    color="#8b5cf6"
                />
                <StatCard
                    icon={<Shield size={24} />}
                    label={t('gov.ssl')}
                    value={serverMetrics.sslValid ? t('gov.sslValid') : t('gov.sslExpired')}
                    subtitle={t('gov.expires', { date: new Date(serverMetrics.sslExpiry).toLocaleDateString(locale()) })}
                    color={serverMetrics.sslValid ? '#10b981' : '#ef4444'}
                />
            </div>

            {/* Resource Usage Bars */}
            <div className="admin-table-container" style={{ marginTop: '12px' }}>
                <h3 style={{ padding: '14px 20px 6px', margin: 0, fontSize: '14px', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                    {t('gov.resources')}
                </h3>
                <div style={{ padding: '8px 20px 16px' }}>
                    <ProgressBar value={serverMetrics.cpuUsage} max={100} color={serverMetrics.cpuUsage > 80 ? '#ef4444' : serverMetrics.cpuUsage > 60 ? '#f59e0b' : '#10b981'} label={t('gov.cpu')} />
                    <ProgressBar value={serverMetrics.memoryUsage} max={100} color={serverMetrics.memoryUsage > 80 ? '#ef4444' : serverMetrics.memoryUsage > 60 ? '#f59e0b' : '#3b82f6'} label={t('gov.mem')} />
                    <ProgressBar value={serverMetrics.diskUsage} max={100} color={serverMetrics.diskUsage > 80 ? '#ef4444' : '#6366f1'} label={t('gov.disk')} />
                    <ProgressBar value={serverMetrics.redisHitRate} max={100} color="#10b981" label={t('gov.redis')} />
                </div>
            </div>

            {/* Service Status Grid */}
            <div className="admin-table-container" style={{ marginTop: '12px' }}>
                <h3 style={{ padding: '14px 20px 6px', margin: 0, fontSize: '14px', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                    {t('gov.services')}
                </h3>
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>{t('gov.th.service')}</th>
                            <th>{t('gov.th.status')}</th>
                            <th>{t('gov.th.version')}</th>
                            <th>{t('gov.th.response')}</th>
                            <th>{t('gov.th.connections')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {[
                            { name: 'API Gateway', status: 'UP', version: 'v2.1.0', response: '12ms', connections: serverMetrics.activeConnections },
                            { name: 'Order Service', status: 'UP', version: 'v1.8.3', response: '28ms', connections: 34 },
                            { name: 'Table Service', status: 'UP', version: 'v1.5.1', response: '15ms', connections: 18 },
                            { name: 'Device Service', status: 'UP', version: 'v1.6.0', response: '22ms', connections: serverMetrics.mqttConnections },
                            { name: 'Payment Service', status: 'UP', version: 'v1.3.2', response: '45ms', connections: 12 },
                            { name: 'MQTT Broker (EMQX)', status: 'UP', version: 'v5.4.0', response: '3ms', connections: serverMetrics.mqttConnections },
                            { name: 'MySQL Primary', status: 'UP', version: '8.0.36', response: '5ms', connections: serverMetrics.dbConnections },
                            { name: 'MySQL Replica', status: 'UP', version: '8.0.36', response: '7ms', connections: 16 },
                            { name: 'Redis Cache', status: 'UP', version: '7.2.4', response: '1ms', connections: 42 },
                            { name: 'Kafka Broker', status: 'UP', version: '3.6.1', response: '8ms', connections: 6 },
                        ].map((svc, i) => (
                            <tr key={i}>
                                <td>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        {svc.status === 'UP' ? <Wifi size={14} style={{ color: '#10b981' }} /> : <WifiOff size={14} style={{ color: '#ef4444' }} />}
                                        <span style={{ fontWeight: 600 }}>{svc.name}</span>
                                    </span>
                                </td>
                                <td><span className={`status-badge ${svc.status === 'UP' ? 'completed' : 'cancelled'}`}>{svc.status}</span></td>
                                <td><span style={{ fontFamily: 'monospace', fontSize: '12px' }}>{svc.version}</span></td>
                                <td><span style={{ fontWeight: 600, color: '#10b981' }}>{svc.response}</span></td>
                                <td>{svc.connections}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* ══════════════════════════════════════════════════════════ */}
            {/* SECTION 5: PLATFORM INFO */}
            {/* ══════════════════════════════════════════════════════════ */}
            <SectionHeader icon={<HardDrive size={20} />} title={t('gov.plat.title')} subtitle={t('gov.plat.sub')} />

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '12px', marginBottom: '24px' }}>
                {[
                    { label: t('gov.java'), value: `JDK ${serverMetrics.javaVersion}` },
                    { label: 'Spring Boot', value: serverMetrics.springBootVersion },
                    { label: t('gov.lastDeploy'), value: new Date(serverMetrics.lastDeployment).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) },
                    { label: t('gov.kafkaLag'), value: t('gov.messages', { n: serverMetrics.kafkaLag }) },
                    { label: t('gov.dbEngine'), value: 'MySQL 8.0 Cluster' },
                    { label: t('gov.cloud'), value: 'AWS ap-southeast-1' },
                ].map((item, i) => (
                    <div key={i} style={{ padding: '12px 16px', borderRadius: '8px', backgroundColor: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)' }}>
                        <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{item.label}</div>
                        <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text-primary)', marginTop: '4px' }}>{item.value}</div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default GlobalOverviewPanel;
