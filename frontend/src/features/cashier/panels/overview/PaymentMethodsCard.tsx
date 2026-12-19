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

import { ShoppingBag } from 'lucide-react';
import { t, lbl } from '@/i18n';

interface PaymentMethodsCardProps {
    paymentMethodStats: Record<string, number>;
    timeFilterLabel: string;
}

function PaymentMethodsCard({ paymentMethodStats, timeFilterLabel }: PaymentMethodsCardProps) {
    return (
        <div className="admin-card">
            <div className="admin-card-header">
                <h3><ShoppingBag size={18} /> {t('ov.payMethods')}</h3>
                <span className="filter-badge">{timeFilterLabel}</span>
            </div>
            <div className="admin-card-body">
                {Object.keys(paymentMethodStats).length === 0 ? (
                    <div className="admin-empty-state">
                        <ShoppingBag size={32} />
                        <p>{t('ov.noPay')}</p>
                    </div>
                ) : (
                    <div className="payment-methods-list">
                        {Object.entries(paymentMethodStats)
                            .sort(([, a], [, b]) => b - a)
                            .map(([method, count], idx) => {
                                const total = Object.values(paymentMethodStats).reduce((a, b) => a + b, 0);
                                const percentage = Math.round((count / total) * 100);
                                return (
                                    <div key={idx} className="payment-method-item">
                                        <div className="payment-method-info">
                                            <span className="payment-method-name" style={{ textTransform: 'capitalize' }}>
                                                {lbl('pm', method)}
                                            </span>
                                            <span className="payment-method-count">{t('ov.ordersPct', { n: count, p: percentage })}</span>
                                        </div>
                                        <div className="payment-method-bar">
                                            <div
                                                className="payment-method-bar-fill"
                                                style={{ width: `${percentage}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                    </div>
                )}
            </div>
        </div>
    );
}

export default PaymentMethodsCard;
