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

import { t } from '@/i18n';

function StoreClosedOverlay() {
    return (
        <div className="store-closed-overlay">
            <span className="overlay-title">{t('sc.welcome')}</span>
            <div className="overlay-message-container">
                <span className="overlay-message line-1">{t('sc.closedNow')}</span>
                <span className="overlay-message line-2">{t('sc.checkHours')}</span>
                <span className="overlay-message line-3">{t('sc.seeYou')}</span>
            </div>

            {/* Store Schedule */}
            <div className="store-schedule">
                <div className="schedule-title">{t('sc.hours')}</div>
                <table className="schedule-table">
                    <tbody>
                        <tr>
                            <td className="day">{t('day.monday')}</td>
                            <td className="status open">{t('store.open')}</td>
                            <td className="time">08:00</td>
                            <td className="separator">-</td>
                            <td className="time">22:00</td>
                        </tr>
                        <tr>
                            <td className="day">{t('day.tuesday')}</td>
                            <td className="status open">{t('store.open')}</td>
                            <td className="time">08:00</td>
                            <td className="separator">-</td>
                            <td className="time">22:00</td>
                        </tr>
                        <tr>
                            <td className="day">{t('day.wednesday')}</td>
                            <td className="status open">{t('store.open')}</td>
                            <td className="time">08:00</td>
                            <td className="separator">-</td>
                            <td className="time">22:00</td>
                        </tr>
                        <tr>
                            <td className="day">{t('day.thursday')}</td>
                            <td className="status open">{t('store.open')}</td>
                            <td className="time">08:00</td>
                            <td className="separator">-</td>
                            <td className="time">22:00</td>
                        </tr>
                        <tr>
                            <td className="day">{t('day.friday')}</td>
                            <td className="status open">{t('store.open')}</td>
                            <td className="time">08:00</td>
                            <td className="separator">-</td>
                            <td className="time">23:00</td>
                        </tr>
                        <tr>
                            <td className="day">{t('day.saturday')}</td>
                            <td className="status open">{t('store.open')}</td>
                            <td className="time">09:00</td>
                            <td className="separator">-</td>
                            <td className="time">23:00</td>
                        </tr>
                        <tr>
                            <td className="day">{t('day.sunday')}</td>
                            <td className="status closed">{t('store.closed')}</td>
                            <td className="time">-</td>
                            <td className="separator">-</td>
                            <td className="time">-</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default StoreClosedOverlay;
