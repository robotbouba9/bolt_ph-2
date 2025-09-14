import React from 'react'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { Sale } from '@/types'

interface PrintReceiptProps {
  sale: Sale
  storeName: string
  storeAddress: string
  storePhone: string
}

export function PrintReceipt({ sale, storeName, storeAddress, storePhone }: PrintReceiptProps) {
  const printReceipt = () => {
    const printWindow = window.open('', '_blank')
    if (!printWindow) return

    const receiptHTML = `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>فاتورة - ${sale.saleNumber}</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          body {
            font-family: 'Arial', sans-serif;
            font-size: 12px;
            line-height: 1.4;
            color: #000;
            background: #fff;
            width: 80mm;
            margin: 0 auto;
            padding: 10px;
          }
          
          .header {
            text-align: center;
            margin-bottom: 20px;
            border-bottom: 2px solid #000;
            padding-bottom: 10px;
          }
          
          .store-name {
            font-size: 18px;
            font-weight: bold;
            margin-bottom: 5px;
          }
          
          .store-info {
            font-size: 10px;
            margin-bottom: 2px;
          }
          
          .receipt-info {
            margin-bottom: 15px;
            font-size: 11px;
          }
          
          .receipt-info div {
            display: flex;
            justify-content: space-between;
            margin-bottom: 3px;
          }
          
          .items-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 15px;
          }
          
          .items-table th,
          .items-table td {
            padding: 5px 2px;
            text-align: right;
            border-bottom: 1px solid #ddd;
            font-size: 10px;
          }
          
          .items-table th {
            background: #f5f5f5;
            font-weight: bold;
          }
          
          .totals {
            border-top: 2px solid #000;
            padding-top: 10px;
            margin-bottom: 15px;
          }
          
          .totals div {
            display: flex;
            justify-content: space-between;
            margin-bottom: 5px;
            font-size: 11px;
          }
          
          .total-final {
            font-weight: bold;
            font-size: 14px;
            border-top: 1px solid #000;
            padding-top: 5px;
          }
          
          .footer {
            text-align: center;
            font-size: 10px;
            margin-top: 20px;
            border-top: 1px dashed #000;
            padding-top: 10px;
          }
          
          .payment-info {
            margin-bottom: 10px;
            font-size: 11px;
          }
          
          @media print {
            body {
              width: auto;
              margin: 0;
              padding: 5px;
            }
            
            .no-print {
              display: none;
            }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="store-name">${storeName}</div>
          <div class="store-info">${storeAddress}</div>
          <div class="store-info">هاتف: ${storePhone}</div>
        </div>
        
        <div class="receipt-info">
          <div>
            <span>رقم الفاتورة:</span>
            <span>${sale.saleNumber}</span>
          </div>
          <div>
            <span>التاريخ:</span>
            <span>${formatDate(sale.createdAt)}</span>
          </div>
          <div>
            <span>الكاشير:</span>
            <span>المستخدم</span>
          </div>
        </div>
        
        <table class="items-table">
          <thead>
            <tr>
              <th>المنتج</th>
              <th>الكمية</th>
              <th>السعر</th>
              <th>المجموع</th>
            </tr>
          </thead>
          <tbody>
            ${sale.items.map(item => `
              <tr>
                <td>منتج ${item.productId}</td>
                <td>${item.quantity}</td>
                <td>${formatCurrency(item.unitPrice, 'SAR')}</td>
                <td>${formatCurrency(item.totalPrice, 'SAR')}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        
        <div class="totals">
          <div>
            <span>المجموع الفرعي:</span>
            <span>${formatCurrency(sale.subtotal, 'SAR')}</span>
          </div>
          <div>
            <span>الخصم:</span>
            <span>${formatCurrency(sale.discountAmount, 'SAR')}</span>
          </div>
          <div>
            <span>الضريبة (15%):</span>
            <span>${formatCurrency(sale.taxAmount, 'SAR')}</span>
          </div>
          <div class="total-final">
            <span>الإجمالي:</span>
            <span>${formatCurrency(sale.total, 'SAR')}</span>
          </div>
        </div>
        
        <div class="payment-info">
          <div>
            <span>طريقة الدفع:</span>
            <span>${sale.paymentMethod.type === 'cash' ? 'نقداً' : 'بطاقة'}</span>
          </div>
          <div>
            <span>المبلغ المدفوع:</span>
            <span>${formatCurrency(sale.paidAmount, 'SAR')}</span>
          </div>
          ${sale.changeAmount > 0 ? `
          <div>
            <span>المتبقي:</span>
            <span>${formatCurrency(sale.changeAmount, 'SAR')}</span>
          </div>
          ` : ''}
        </div>
        
        <div class="footer">
          <div>شكراً لزيارتكم</div>
          <div>نتطلع لخدمتكم مرة أخرى</div>
        </div>
        
        <script>
          window.onload = function() {
            window.print();
            setTimeout(function() {
              window.close();
            }, 1000);
          }
        </script>
      </body>
      </html>
    `

    printWindow.document.write(receiptHTML)
    printWindow.document.close()
  }

  return (
    <button
      onClick={printReceipt}
      className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
    >
      طباعة الفاتورة
    </button>
  )
}