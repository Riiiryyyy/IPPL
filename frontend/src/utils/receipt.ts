import { formatCurrency } from '@/utils/formatters';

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
    new Date(value || Date.now()).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

/** Ubah data order atau booking dari backend menjadi data struk. */
export const toReceipt = (record: any, tableName?: string): ReceiptData => {
    const isBooking = !record.order_items && !!record.pre_order_items;
    const rows: any[] = record.order_items || record.pre_order_items || [];
    return {
        number: record.order_code || `${isBooking ? 'BKG' : 'ORD'}-${record.id}`,
        date: formatDate(record.created_at),
        type: isBooking ? 'Booking' : record.order_type === 'takeaway' ? 'Takeaway' : 'Dine-in',
        table: record.order_type === 'takeaway' ? undefined : tableName,
        customer: record.customer_name,
        schedule: record.booking_date_time ? formatDate(record.booking_date_time) : undefined,
        items: rows.map((item) => ({
            name: item.product?.name || item.product_name || 'Item',
            note: [item.size?.name, item.sugar_level?.name].filter(Boolean).join(', '),
            quantity: item.quantity,
            price: item.price ?? item.subtotal / item.quantity,
            subtotal: item.subtotal,
        })),
        subtotal: record.subtotal || 0,
        discount: record.discount || 0,
        tax: record.tax || 0,
        total: record.total || 0,
        voucher: record.voucher_code || undefined,
        payment: record.payment_method === 'qris' ? 'QRIS' : record.payment_method === 'cash' ? 'Cash' : record.payment_method || '-',
    };
};

const escapeHtml = (value: unknown): string =>
    String(value).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const row = (label: string, value: string, className = ''): string =>
    `<div class="row ${className}"><span>${escapeHtml(label)}</span><span>${escapeHtml(value)}</span></div>`;

const buildHtml = (r: ReceiptData): string => `<!doctype html>
<html lang="id"><head><meta charset="utf-8"><title>Struk-${escapeHtml(r.number)}</title>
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
<div class="center">Struk Pembayaran</div>
<hr>
${row('No', r.number)}
${row('Tanggal', r.date)}
${row('Tipe', r.type)}
${r.table ? row('Meja', r.table) : ''}
${r.customer ? row('Pelanggan', r.customer) : ''}
${r.schedule ? row('Jadwal', r.schedule) : ''}
<hr>
${r.items.map((i) => `<div class="item">
    <div>${escapeHtml(i.name)}</div>
    ${i.note ? `<div class="note">${escapeHtml(i.note)}</div>` : ''}
    ${row(`${i.quantity} x ${formatCurrency(i.price)}`, formatCurrency(i.subtotal))}
</div>`).join('')}
<hr>
${row('Subtotal', formatCurrency(r.subtotal))}
${r.discount > 0 ? row(r.voucher ? `Diskon (${r.voucher})` : 'Diskon', `-${formatCurrency(r.discount)}`) : ''}
${row('Pajak 12%', formatCurrency(r.tax))}
${row('TOTAL', formatCurrency(r.total), 'total')}
${row('Pembayaran', r.payment)}
<hr>
<div class="center">LUNAS</div>
<div class="center">Terima kasih sudah berkunjung!</div>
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
    document.title = `Struk-${receipt.number}`;
    win.onafterprint = () => {
        document.title = previousTitle;
        frame.remove();
    };
    win.focus();
    win.print();
};
