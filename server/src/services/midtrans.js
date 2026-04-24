const midtransClient = require('midtrans-client');

const snap = new midtransClient.Snap({
  isProduction: process.env.MIDTRANS_IS_PRODUCTION === 'true',
  serverKey: process.env.MIDTRANS_SERVER_KEY,
  clientKey: process.env.MIDTRANS_CLIENT_KEY,
});

const coreApi = new midtransClient.CoreApi({
  isProduction: process.env.MIDTRANS_IS_PRODUCTION === 'true',
  serverKey: process.env.MIDTRANS_SERVER_KEY,
  clientKey: process.env.MIDTRANS_CLIENT_KEY,
});

/**
 * Buat Snap Token untuk checkout
 * @param {Object} params
 */
const createSnapToken = async ({ orderId, amount, customerName, customerEmail, customerPhone, itemName }) => {
  const parameter = {
    transaction_details: {
      order_id: orderId,
      gross_amount: amount,
    },
    item_details: [
      {
        id: 'course-001',
        price: amount,
        quantity: 1,
        name: itemName.substring(0, 50), // max 50 chars
      },
    ],
    customer_details: {
      first_name: customerName,
      email: customerEmail,
      ...(customerPhone ? { phone: customerPhone } : {}),
    },
    expiry: {
      unit: 'hours',
      duration: 24,
    },
    callbacks: {
      finish: `${process.env.FRONTEND_URL}/payment/status`,
      unfinish: `${process.env.FRONTEND_URL}/payment/status`,
      error: `${process.env.FRONTEND_URL}/payment/status`,
    }
  };

  const transaction = await snap.createTransaction(parameter);
  return {
    snap_token: transaction.token,
    snap_redirect_url: transaction.redirect_url,
  };
};

/**
 * Verifikasi signature key dari webhook Midtrans
 * @param {string} orderId
 * @param {string} statusCode
 * @param {string} grossAmount
 * @param {string} receivedSignature
 */
const verifySignature = (orderId, statusCode, grossAmount, receivedSignature) => {
  const crypto = require('crypto');
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  const rawString = `${orderId}${statusCode}${grossAmount}${serverKey}`;
  const expectedSignature = crypto.createHash('sha512').update(rawString).digest('hex');
  return expectedSignature === receivedSignature;
};

module.exports = { snap, coreApi, createSnapToken, verifySignature };
