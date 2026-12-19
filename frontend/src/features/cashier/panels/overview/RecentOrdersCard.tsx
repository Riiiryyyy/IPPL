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

import { Clock, ChevronRight, Package } from 'lucide-react';
import type { Order, Table } from '@/core/types';
import { t, tr, lbl, locale } from '@/i18n';

interface RecentOrdersCardProps {
    recentActivity: Order[];
    tables: Table[];
    onSelectOrder: (order: Order) => void;
}

function RecentOrdersCard({ recentActivity, tables, onSelectOrder }: RecentOrdersCardProps) {
    return (
        <div className="admin-card">
            <div className="admin-card-header">
                <h3><Clock size={18} /> {t('ov.recent')}</h3>
                <button className="admin-link-btn">{t('ov.viewAll')} <ChevronRight size={14} /></button>
            </div>
            <div className="admin-card-body">
                {recentActivity.length === 0 ? (
                    <div className="admin-empty-state">
                        <Package size={32} />
                        <p>{t('ov.noRecent')}</p>
                    </div>
                ) : (
                    <table className="admin-table mini">
                        <thead>
                            <tr>
                                <th rowSpan={2}>{t('ov.th.orderId')}</th>
                                <th rowSpan={2}>{t('ov.th.type')}</th>
                                <th rowSpan={2}>{t('ov.th.table')}</th>
                                <th rowSpan={2}>{t('ov.th.total')}</th>
                                <th colSpan={2} style={{ textAlign: 'center' }}>{t('ov.th.payment')}</th>
                            </tr>
                            <tr>
                                <th>{t('ov.th.method')}</th>
                                <th>{t('c.status')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentActivity.map((item) => {
                                if (!item) return null;
                                const type = item.order_type || 'dine-in';
                                const typeClass = (type || '').toLowerCase().replace(' ', '-');
                                const isTakeaway = typeClass === 'takeaway';

                                let tableName = '-';
                                if (!isTakeaway && item.table_id) {
                                    const table = tables.find(tb => tb.id === item.table_id);
                                    tableName = table ? tr(table.name) : t('tbl.fallback', { n: item.table_id });
                                }

                                return (
                                    <tr key={item.id} onClick={() => onSelectOrder(item)} style={{ cursor: 'pointer' }}>
                                        <td className="order-id" title={item.order_code || `ORD-${item.id}`}>
                                            {item.order_code || `ORD-${item.id}`}
                                        </td>
                                        <td><span className={`order-type-badge ${typeClass}`}>{lbl('ot', type)}</span></td>
                                        <td>{tableName}</td>
                                        <td className="order-total">Rp {item.total?.toLocaleString(locale()) || '0'}</td>
                                        <td style={{ textTransform: 'capitalize' }}>{item.payment_method ? lbl('pm', item.payment_method) : '-'}</td>
                                        <td><span className={`status-badge ${item.payment_status || 'pending'}`}>{lbl('st', item.payment_status || 'pending')}</span></td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

export default RecentOrdersCard;
