import { formatCurrency } from '@/utils/formatters';
import { t, tr, lbl, locale, getLang } from '@/i18n';

export interface ReceiptItem {
    name: string;
    note: string;
    quantity: number;
    price: number;
    subtotal: number;
}

export interface ReceiptData {
    number: string;
    date: string;
    type: string;
    table?: string;
    customer?: string;
    schedule?: string;
    items: ReceiptItem[];
    subtotal: number;
    discount: number;
    tax: number;
    total: number;
    voucher?: string;
    payment: string;
}

const formatDate = (value?: string): string =>
    new Date(value || Date.now()).toLocaleString(locale(), { dateStyle: 'medium', timeStyle: 'short' });

/** Ubah data order atau booking dari backend menjadi data struk. */
export const toReceipt = (record: any, tableName?: string): ReceiptData => {
    const isBooking = !record.order_items && !!record.pre_order_items;
    const rows: any[] = record.order_items || record.pre_order_items || [];
    return {
        number: record.order_code || `${isBooking ? 'BKG' : 'ORD'}-${record.id}`,
        date: record.created_at || new Date().toISOString(),
        type: isBooking ? 'booking' : record.order_type === 'takeaway' ? 'takeaway' : 'dine-in',
        table: record.order_type === 'takeaway' ? undefined : tableName,
        customer: record.customer_name,
        schedule: record.booking_date_time || undefined,
        items: rows.map((item) => ({
            name: item.product?.name || item.product_name || '',
            note: [item.size?.name, item.sugar_level?.name].filter(Boolean).map((v: string) => v).join(', '),
            quantity: item.quantity,
            price: item.price ?? item.subtotal / item.quantity,
            subtotal: item.subtotal,
        })),
        subtotal: record.subtotal || 0,
        discount: record.discount || 0,
        tax: record.tax || 0,
        total: record.total || 0,
        voucher: record.voucher_code || undefined,
        payment: record.payment_method || '-',
    };
};

const receiptTypeLabel = (type: string): string =>
    type === 'booking' ? t('rc.booking') : lbl('ot', type);

const escapeHtml = (value: unknown): string =>
    String(value).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const row = (label: string, value: string, className = ''): string =>
    `<div class="row ${className}"><span>${escapeHtml(label)}</span><span>${escapeHtml(value)}</span></div>`;

const buildHtml = (r: ReceiptData): string => `<!doctype html>
<html lang="${getLang()}"><head><meta charset="utf-8"><title>${escapeHtml(t('rc.fileName', { n: r.number }))}</title>
<style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { width: 80mm; padding: 5mm 4mm; font: 12px/1.45 'Courier New', monospace; color: #000; background: #fff; }
    h1 { font-size: 16px; text-align: center; }
    .center { text-align: center; }
    hr { border: 0; border-top: 1px dashed #000; margin: 6px 0; }
    .row { display: flex; justify-content: space-between; gap: 8px; }
    .row span:last-child { text-align: right; }
    .item { margin-bottom: 4px; }
    .note { font-size: 11px; }
    .total { font-size: 14px; font-weight: bold; }
</style></head><body>
<h1>AVERION COFFEE</h1>
<div class="center">${escapeHtml(t('rc.header'))}</div>
<hr>
${row(t('rc.no'), r.number)}
${row(t('rc.date'), formatDate(r.date))}
${row(t('rc.type'), receiptTypeLabel(r.type))}
${r.table ? row(t('rc.table'), tr(r.table)) : ''}
${r.customer ? row(t('rc.customer'), r.customer) : ''}
${r.schedule ? row(t('rc.schedule'), formatDate(r.schedule)) : ''}
<hr>
${r.items.map((i) => `<div class="item">
    <div>${escapeHtml(i.name ? tr(i.name) : t('rc.item'))}</div>
    ${i.note ? `<div class="note">${escapeHtml(i.note.split(', ').map((p) => tr(p)).join(', '))}</div>` : ''}
    ${row(`${i.quantity} x ${formatCurrency(i.price)}`, formatCurrency(i.subtotal))}
</div>`).join('')}
<hr>
${row(t('rc.subtotal'), formatCurrency(r.subtotal))}
${r.discount > 0 ? row(r.voucher ? t('rc.discountCode', { code: r.voucher }) : t('rc.discount'), `-${formatCurrency(r.discount)}`) : ''}
${row(t('rc.tax'), formatCurrency(r.tax))}
${row(t('rc.total'), formatCurrency(r.total), 'total')}
${row(t('rc.payment'), lbl('pm', r.payment))}
<hr>
<div class="center">${escapeHtml(t('rc.paid'))}</div>
<div class="center">${escapeHtml(t('rc.thanks'))}</div>
</body></html>`;

/** Buka dialog cetak browser (bisa "Save as PDF" atau printer struk 80 mm). */
export const printReceipt = (receipt: ReceiptData): void => {
    const frame = document.createElement('iframe');
    frame.className = 'receipt-frame';
    frame.setAttribute('aria-hidden', 'true');
    Object.assign(frame.style, { position: 'fixed', left: '-10000px', top: '0', width: '80mm', height: '10px', border: '0' });
    document.body.appendChild(frame);

    const doc = frame.contentDocument!;
    const win = frame.contentWindow!;
    doc.open();
    doc.write(buildHtml(receipt));
    doc.close();

    // Tinggi kertas mengikuti isi struk
    const heightMm = Math.ceil((doc.body.scrollHeight * 25.4) / 96) + 4;
    const page = doc.createElement('style');
    page.textContent = `@page { size: 80mm ${heightMm}mm; margin: 0; }`;
    doc.head.appendChild(page);

    // Judul halaman dipakai browser sebagai nama file PDF
    const previousTitle = document.title;
    document.title = t('rc.fileName', { n: receipt.number });
    win.onafterprint = () => {
        document.title = previousTitle;
        frame.remove();
    };
    win.focus();
    win.print();
};
