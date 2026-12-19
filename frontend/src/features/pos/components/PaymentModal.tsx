import React, { useRef, useState } from 'react';
import { X, QrCode, Banknote, Check, Clock, Info, Loader2 } from 'lucide-react';
import { formatCurrency } from '@/utils/formatters';
import { t } from '@/i18n';

interface PaymentModalProps {
    isOpen: boolean;
    onClose: () => void;
    total: number;
    onPaymentComplete?: (method: 'qris' | 'cash') => void;
}

type PaymentMethod = 'qris' | 'cash' | null;
type PaymentStatus = 'selecting' | 'waiting' | 'qris_ready' | 'processing' | 'success' | 'failed';

const PaymentModal: React.FC<PaymentModalProps> = ({
    isOpen,
    onClose,
    total,
    onPaymentComplete
}) => {
    const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>(null);
    const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('selecting');
    const [qrLoaded, setQrLoaded] = useState<boolean>(false);
    // Penanda transaksi sukses yang selalu terbaru (tidak terjebak stale closure setTimeout)
    const successRef = useRef(false);
    const completedRef = useRef(false);

    if (!isOpen) return null;

    const handleClose = () => {
        const wasSuccess = successRef.current && !completedRef.current;
        if (wasSuccess) completedRef.current = true;
        const method = selectedMethod || 'cash';
        setSelectedMethod(null);
        setPaymentStatus('selecting');
        setQrLoaded(false);
        onClose();
        if (wasSuccess && onPaymentComplete) {
            onPaymentComplete(method);
        }
    };

    const handleMethodSelect = (method: PaymentMethod) => {
        successRef.current = false;
        completedRef.current = false;
        setSelectedMethod(method);
        if (method === 'cash') {
            setPaymentStatus('waiting');
        } else if (method === 'qris') {
            // Simulated delay for QR generation to show skeleton
            setPaymentStatus('waiting');
            setTimeout(() => {
                setPaymentStatus('qris_ready');
            }, 2500);
        }
    };

    const completePayment = () => {
        setPaymentStatus('processing');
        setTimeout(() => {
            successRef.current = true;
            setPaymentStatus('success');
            setTimeout(() => {
                handleClose();
            }, 1500);
        }, 1500);
    };

    return (
        <div className="modal-overlay">
            <div className="payment-modal" onClick={(e) => e.stopPropagation()}>
                <div className="payment-modal-header">
                    <h2>{t('pay.title')}</h2>
                    <button className="modal-close-btn" onClick={handleClose}>
                        <X size={20} />
                    </button>
                </div>

                {paymentStatus !== 'qris_ready' && paymentStatus !== 'waiting' && paymentStatus !== 'processing' && (
                    <div className="payment-total">
                        <span className="payment-total-label">{t('pay.totalAmount')}</span>
                        <span className="payment-total-value">{formatCurrency(total)}</span>
                    </div>
                )}
                
                {(paymentStatus === 'waiting' || paymentStatus === 'processing') && selectedMethod === 'cash' && (
                    <div className="payment-total">
                        <span className="payment-total-label">{t('pay.totalAmount')}</span>
                        <span className="payment-total-value">{formatCurrency(total)}</span>
                    </div>
                )}
                
                {paymentStatus === 'processing' && selectedMethod === 'qris' && (
                    <div className="payment-total">
                        <span className="payment-total-label">{t('pay.totalAmount')}</span>
                        <span className="payment-total-value">{formatCurrency(total)}</span>
                    </div>
                )}

                {paymentStatus === 'processing' ? (
                    <div className="payment-processing">
                        <div className="processing-spinner"></div>
                        <p>{t('pay.processing')}</p>
                    </div>
                ) : paymentStatus === 'success' ? (
                    <div className="payment-success">
                        <div className="success-icon">
                            <Check size={48} />
                        </div>
                        <h3>{t('pay.success')}</h3>
                        <p>{t('pay.thanks')}</p>
                    </div>
                ) : paymentStatus === 'failed' ? (
                    <div className="payment-expired">
                        <div className="expired-icon">
                            <X size={48} />
                        </div>
                        <h3>{t('pay.failed')}</h3>
                        <p>{t('pay.failedDesc')}</p>
                        <button
                            className="retry-btn"
                            onClick={() => {
                                setPaymentStatus('selecting');
                                setSelectedMethod(null);
                            }}
                        >
                            {t('pay.retry')}
                        </button>
                    </div>
                ) : paymentStatus === 'waiting' && selectedMethod === 'cash' ? (
                    <div className="payment-waiting">
                        <div className="waiting-icon">
                            <Clock size={48} />
                        </div>
                        <h3>{t('pay.waitConfirm')}</h3>
                        <p>{t('pay.waitCashier')}</p>
                        <p className="polling-info">{t('pay.autoRefresh')}</p>
                        <button
                            className="confirm-cash-btn"
                            onClick={completePayment}
                        >
                            {t('pay.confirmCash')}
                        </button>
                    </div>
                ) : paymentStatus === 'qris_ready' || (paymentStatus === 'waiting' && selectedMethod === 'qris') ? (
                    <div className="payment-qris">
                        <div className="qris-code">
                            {paymentStatus === 'qris_ready' ? (
                                <div className="qris-with-logo">
                                    {!qrLoaded && (
                                        <div className="qris-skeleton">
                                            <div className="skeleton-qr"></div>
                                        </div>
                                    )}
                                    <img
                                        src={`https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=DUMMY_QRIS_STATIC_PAYMENT_DATA_v0.1.0`}
                                        alt={t('pay.qrAlt')}
                                        style={{ display: qrLoaded ? 'block' : 'none', width: '240px', height: '240px' }}
                                        onLoad={() => setQrLoaded(true)}
                                    />
                                    {qrLoaded && (
                                        <div className="qris-logo-overlay">
                                            <img src="./base-icon.png" alt={t('pay.logoAlt')} />
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="qris-skeleton">
                                    <div className="skeleton-qr"></div>
                                </div>
                            )}
                        </div>
                        {(paymentStatus === 'waiting' && selectedMethod === 'qris') || !qrLoaded ? (
                            <>
                                <p className="qris-instruction skeleton-text"></p>
                                <div className="qris-countdown skeleton-text" style={{ width: '140px', margin: '0 auto' }}></div>
                                <p className="polling-info skeleton-text" style={{ width: '200px', margin: '8px auto' }}></p>
                            </>
                        ) : (
                            <>
                                <p className="qris-instruction">{t('pay.scan')}</p>
                                <div className="qris-countdown">
                                    <Clock size={16} />
                                    <span>{t('pay.expires')} <strong>10:57</strong></span>
                                </div>
                                <p className="polling-info">{t('pay.checking')}</p>
                            </>
                        )}
                        
                        <button 
                            className="payment-status-alert waiting"
                            onClick={completePayment}
                            style={{ border: 'none', cursor: 'pointer' }}
                        >
                            <Loader2 size={18} className="spin" />
                            <span>
                                {(paymentStatus === 'waiting' && selectedMethod === 'qris') || !qrLoaded 
                                    ? t('pay.generating') 
                                    : t('pay.waitingPay')}
                            </span>
                        </button>
                    </div>
                ) : !selectedMethod ? (
                    <div className="payment-methods">
                        <p className="payment-methods-title">{t('pay.select')}</p>
                        <div className="payment-method-options">
                            <button
                                className="payment-method-btn"
                                onClick={() => handleMethodSelect('qris')}
                            >
                                <div className="payment-method-icon qris">
                                    <QrCode size={32} />
                                </div>
                                <span className="payment-method-name">QRIS</span>
                                <span className="payment-method-desc">{t('pay.scanToPay')}</span>
                            </button>
                            <button
                                className="payment-method-btn"
                                onClick={() => handleMethodSelect('cash')}
                            >
                                <div className="payment-method-icon cash">
                                    <Banknote size={32} />
                                </div>
                                <span className="payment-method-name">{t('pay.cash')}</span>
                                <span className="payment-method-desc">{t('pay.cashDesc')}</span>
                            </button>
                        </div>
                        <div className="payment-admin-alert">
                            <Info size={16} />
                            <span>{t('pay.adminFee')}</span>
                        </div>
                    </div>
                ) : null}
            </div>
        </div>
    );
};

export default PaymentModal;
