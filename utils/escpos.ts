
import { Sale, Settings } from '../types';
import { formatCurrency } from './formatting';

// Basic ESC/POS Commands
const ESC = 0x1B;
const GS = 0x1D;
const LF = 0x0A; // Line Feed

const CTL_LF = [0x0a];                // Print and line feed
const CTL_FF = [0x0c];                // Form feed
const CTL_CR = [0x0d];                // Carriage return
const CTL_HT = [0x09];                // Horizontal tab
const CTL_VT = [0x0b];                // Vertical tab

const TXT_NORMAL = [ESC, 0x21, 0x00];      // Normal text
const TXT_2HEIGHT = [ESC, 0x21, 0x10];     // Double height text
const TXT_2WIDTH = [ESC, 0x21, 0x20];      // Double width text
const TXT_BOLD_ON = [ESC, 0x45, 0x01];     // Bold on
const TXT_BOLD_OFF = [ESC, 0x45, 0x00];    // Bold off
const TXT_ALIGN_LT = [ESC, 0x61, 0x00];    // Left align
const TXT_ALIGN_CT = [ESC, 0x61, 0x01];    // Center align
const TXT_ALIGN_RT = [ESC, 0x61, 0x02];    // Right align

const BARCODE_HEIGHT = [GS, 0x68, 100];     // Barcode height
const BARCODE_WIDTH = [GS, 0x77, 2];       // Barcode width
const BARCODE_FONT_POS = [GS, 0x48, 2];    // HRI font position (below)
const BARCODE_CODE128 = [GS, 0x6b, 73];    // Barcode type CODE128

const PAPER_FULL_CUT = [GS, 0x56, 0x00];  // Full cut
const PAPER_PART_CUT = [GS, 0x56, 0x01];  // Partial cut

const DHR = '-'.repeat(42); // Dashed Horizontal Rule

class EscPosEncoder {
    private buffer: number[] = [];
    private encoder: TextEncoder;

    constructor() {
        this.encoder = new TextEncoder();
        this.initialize();
    }

    private initialize() {
        this.buffer.push(ESC, 0x40); // Initialize printer
    }

    private addBytes(bytes: number[]) {
        this.buffer.push(...bytes);
    }

    private addText(text: string) {
        const encoded = this.encoder.encode(text);
        encoded.forEach(byte => this.buffer.push(byte));
    }

    newline(lines = 1) {
        for (let i = 0; i < lines; i++) {
            this.addBytes(CTL_LF);
        }
        return this;
    }

    align(align: 'left' | 'center' | 'right') {
        const cmd = {
            left: TXT_ALIGN_LT,
            center: TXT_ALIGN_CT,
            right: TXT_ALIGN_RT,
        }[align];
        this.addBytes(cmd);
        return this;
    }
    
    bold(enable: boolean) {
        this.addBytes(enable ? TXT_BOLD_ON : TXT_BOLD_OFF);
        return this;
    }

    text(text: string, size: 'normal' | 'large' = 'normal') {
        if (size === 'large') {
            this.addBytes(TXT_2HEIGHT);
            this.addBytes(TXT_2WIDTH);
        }
        this.addText(text);
        if (size === 'large') {
            this.addBytes(TXT_NORMAL);
        }
        return this;
    }
    
    barcode(data: string) {
        this.align('center');
        this.addBytes(BARCODE_HEIGHT);
        this.addBytes(BARCODE_WIDTH);
        this.addBytes(BARCODE_FONT_POS);
        this.addBytes(BARCODE_CODE128);
        this.addBytes([data.length]);
        this.addText(data);
        this.newline();
        return this;
    }

    cut() {
        this.addBytes(PAPER_FULL_CUT);
        return this;
    }

    getBuffer(): Uint8Array {
        return new Uint8Array(this.buffer);
    }
}

export const generateEscPos = (sale: Sale, settings: Settings): Uint8Array => {
    const encoder = new EscPosEncoder();
    
    // Header
    encoder.align('center');
    if (settings.showLogo && settings.pharmacyName) {
        encoder.bold(true).text(settings.pharmacyName, 'large').bold(false).newline();
    }
    if (settings.showAddress) encoder.text(settings.address).newline();
    if (settings.showPhoneEmail) encoder.text(`${settings.phone} ${settings.email ? `• ${settings.email}` : ''}`).newline();
    if (settings.website) encoder.text(settings.website).newline();
    if (settings.taxId) encoder.text(settings.taxId).newline();
    if (settings.receiptHeader) encoder.newline().bold(true).text(settings.receiptHeader).bold(false).newline();
    
    // Info
    encoder.align('left').newline().text(DHR).newline();
    if (settings.showInvoiceId) encoder.text(`Invoice: ${sale.invoiceId}`).newline();
    if (settings.showDateTime) encoder.text(`Date: ${new Date(sale.date).toLocaleString()}`).newline();
    if (settings.showCustomerName) encoder.text(`Customer: ${sale.customerName}`).newline();
    if (settings.showSoldBy && sale.soldBy) encoder.text(`Sold By: ${sale.soldBy}`).newline();
    encoder.text(DHR).newline();

    // Items
    encoder.text('Item                  Qty    Price    Total').newline();
    sale.products.forEach(item => {
        const name = `${item.medicineName} (${item.variationName})`.substring(0, 42);
        encoder.text(name).newline();
        
        const qty = item.quantity.toString().padStart(3);
        const price = formatCurrency(item.unitPrice, settings).padStart(8);
        const total = formatCurrency(item.unitPrice * item.quantity, settings).padStart(10);

        encoder.align('right').text(`${qty}   ${price}   ${total}`).newline();
        encoder.align('left');
    });
    
    // Totals
    encoder.text(DHR).newline();
    encoder.align('right');
    encoder.text(`Subtotal: ${formatCurrency(sale.subtotal, settings)}`).newline();
    if (settings.showDiscountDetails && sale.discountAmount && sale.discountAmount > 0) {
        encoder.text(`Discount: -${formatCurrency(sale.discountAmount, settings)}`).newline();
    }
    if (settings.showTaxOnReceipt && sale.taxAmount > 0) {
        encoder.text(`Tax: ${formatCurrency(sale.taxAmount, settings)}`).newline();
    }
    encoder.bold(true).text(`Total: ${formatCurrency(sale.amount, settings)}`).bold(false).newline();
    
    if (settings.showPaymentMethod) {
        encoder.text(`${sale.paymentMethod} Paid: ${formatCurrency(sale.totalPaid, settings)}`).newline();
        const changeDue = sale.totalPaid - sale.amount;
        if(changeDue > 0) {
            encoder.text(`Change: ${formatCurrency(changeDue, settings)}`).newline();
        }
    }
    encoder.align('left');

    // Footer
    encoder.newline().align('center');
    if (settings.showBarcode) {
        encoder.barcode(sale.invoiceId);
    }
    if (settings.receiptFooter) {
        encoder.text(settings.receiptFooter).newline();
    }

    // Cut paper
    encoder.newline(3).cut();

    return encoder.getBuffer();
}
