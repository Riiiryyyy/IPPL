import { Printer, X } from 'lucide-react';
import { formatCurrency } from '@/utils/formatters';
import { printReceipt, type ReceiptData } from '@/utils/receipt';
import { t, lbl } from '@/i18n';

interface ReceiptModalProps {
    receipt: ReceiptData;
    onClose: () => void;
}

export default function ReceiptModal({ receipt, onClose }: ReceiptModalProps) {
    return (
        <div className="admin-modal-overlay">
            <div className="admin-modal" style={{ maxWidth: '420px' }}>
                <div className="admin-modal-header">
                    <h3>{t('rc.successTitle')}</h3>
                    <button className="close-btn" onClick={onClose}><X size={20} /></button>
                </div>
                <div className="admin-modal-body">
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>{receipt.number}</div>
                        <div style={{ fontSize: '24px', fontWeight: 700 }}>{formatCurrency(receipt.total)}</div>
                        <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>{lbl('pm', receipt.payment)}</div>
                    </div>
                </div>
                <div className="admin-modal-footer">
                    <button className="admin-btn secondary" onClick={onClose}>{t('rc.done')}</button>
                    <button
                        className="admin-btn primary"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                        onClick={() => printReceipt(receipt)}
                    >
                        <Printer size={16} /> {t('rc.print')}
                    </button>
                </div>
            </div>
        </div>
    );
}
