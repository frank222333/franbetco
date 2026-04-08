// Receipt HTML generator for Frabetco.ug
function generateReceiptHTML(order) {
  const fmt = (n) => Number(n).toLocaleString('en-UG');
  const dateStr = new Date(order.paid_at || order.created_at).toLocaleString('en-UG', {
    dateStyle: 'long', timeStyle: 'short'
  });

  const itemsHTML = (order.items || []).map(item => `
    <tr>
      <td>${item.product_name}</td>
      <td style="text-align:center">${item.quantity}</td>
      <td style="text-align:right">UGX ${fmt(item.unit_price)}</td>
      <td style="text-align:right">UGX ${fmt(item.subtotal)}</td>
    </tr>
  `).join('');

  const paymentLabel = order.payment_method === 'mobile_money'
    ? `Mobile Money (${(order.mobile_money_provider || '').toUpperCase()})`
    : 'Cash';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Receipt - ${order.order_number}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; background: #f5f5f5; padding: 20px; }
    .receipt { background: white; max-width: 700px; margin: 0 auto; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 20px rgba(0,0,0,0.1); }
    .header { background: linear-gradient(135deg, #1a2a6c, #b21f1f); color: white; padding: 30px; text-align: center; }
    .header h1 { font-size: 28px; font-weight: 800; letter-spacing: 2px; }
    .header p { opacity: 0.85; margin-top: 4px; font-size: 13px; }
    .receipt-badge { background: #f0f4ff; border: 2px solid #1a2a6c; border-radius: 6px; padding: 12px 20px; margin: 20px; display: flex; justify-content: space-between; align-items: center; }
    .receipt-badge .label { font-size: 12px; color: #666; text-transform: uppercase; letter-spacing: 1px; }
    .receipt-badge .value { font-size: 18px; font-weight: 700; color: #1a2a6c; }
    .paid-stamp { color: #22c55e; font-weight: 800; font-size: 20px; border: 3px solid #22c55e; padding: 4px 12px; border-radius: 4px; transform: rotate(-5deg); display: inline-block; }
    .section { padding: 20px; border-bottom: 1px solid #eee; }
    .section h3 { font-size: 13px; text-transform: uppercase; letter-spacing: 1px; color: #888; margin-bottom: 10px; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .info-item .key { font-size: 12px; color: #999; }
    .info-item .val { font-size: 14px; font-weight: 600; color: #333; }
    table { width: 100%; border-collapse: collapse; }
    th { background: #f8f8f8; padding: 10px; text-align: left; font-size: 12px; color: #666; text-transform: uppercase; }
    td { padding: 12px 10px; border-bottom: 1px solid #f0f0f0; font-size: 14px; }
    .total-row { background: #1a2a6c; color: white; }
    .total-row td { padding: 14px 10px; font-weight: 700; font-size: 16px; }
    .footer { text-align: center; padding: 20px; color: #888; font-size: 12px; }
    @media print { body { background: white; padding: 0; } .receipt { box-shadow: none; } }
  </style>
</head>
<body>
<div class="receipt">
  <div class="header">
    <h1>FRABETCO.UG</h1>
    <p>Computers & Phone Accessories | Kampala, Uganda</p>
    <p>📞 +256 070 850 4714 (Airtel) | +256 078 315 6375 (MTN) | 📧 frankjah08@gmail.com</p>
  </div>

  <div style="display:flex; justify-content:space-between; align-items:center; padding: 16px 20px; background:#fafafa;">
    <div>
      <div style="font-size:12px;color:#888;text-transform:uppercase;letter-spacing:1px">Payment Receipt</div>
      <div style="font-size:22px;font-weight:800;color:#1a2a6c">${order.order_number}</div>
    </div>
    <div class="paid-stamp">PAID</div>
  </div>

  <div class="section">
    <h3>Customer Details</h3>
    <div class="info-grid">
      <div class="info-item"><div class="key">Name</div><div class="val">${order.full_name}</div></div>
      <div class="info-item"><div class="key">Phone</div><div class="val">${order.phone}</div></div>
      <div class="info-item"><div class="key">Email</div><div class="val">${order.email}</div></div>
      <div class="info-item"><div class="key">Location</div><div class="val">${order.delivery_address || order.location || 'N/A'}</div></div>
    </div>
  </div>

  <div class="section">
    <h3>Items Purchased</h3>
    <table>
      <thead><tr><th>Item</th><th style="text-align:center">Qty</th><th style="text-align:right">Unit Price</th><th style="text-align:right">Subtotal</th></tr></thead>
      <tbody>${itemsHTML}</tbody>
      <tfoot>
        <tr class="total-row">
          <td colspan="3">Total Amount Paid</td>
          <td style="text-align:right">UGX ${fmt(order.amount_paid || order.total_amount)}</td>
        </tr>
      </tfoot>
    </table>
  </div>

  <div class="section">
    <h3>Payment Details</h3>
    <div class="info-grid">
      <div class="info-item"><div class="key">Payment Method</div><div class="val">${paymentLabel}</div></div>
      ${order.transaction_reference ? `<div class="info-item"><div class="key">Transaction Ref</div><div class="val">${order.transaction_reference}</div></div>` : ''}
      <div class="info-item"><div class="key">Date & Time</div><div class="val">${dateStr}</div></div>
    </div>
  </div>

  <div class="footer">
    <p>Thank you for shopping with <strong>Frabetco.ug</strong>!</p>
    <p>For support: WhatsApp +256 075 003 1974 | frankjah08@gmail.com</p>
    <p style="margin-top:8px;color:#ccc">This is an official receipt. Keep for your records.</p>
  </div>
</div>
<script>
  // Auto-print if ?print=1
  if (new URLSearchParams(window.location.search).get('print') === '1') window.print();
</script>
</body>
</html>`;
}

module.exports = { generateReceiptHTML };
