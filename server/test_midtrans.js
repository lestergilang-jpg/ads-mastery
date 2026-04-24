const midtransClient = require('midtrans-client');

const snap = new midtransClient.Snap({
  isProduction: true,
  serverKey: process.env.MIDTRANS_SERVER_KEY,
  clientKey: process.env.MIDTRANS_CLIENT_KEY,
});

const testMidtrans = async () => {
  try {
    const parameter = {
      transaction_details: {
        order_id: `TEST-${Date.now()}`,
        gross_amount: 497000,
      },
      item_details: [{ id: 'course-001', price: 497000, quantity: 1, name: 'Shopee Ads Mastery' }],
      customer_details: { first_name: 'Test User', email: 'test@example.com' },
    };
    console.log("Sending request to Midtrans Production...");
    const transaction = await snap.createTransaction(parameter);
    console.log("SUCCESS:", transaction.token);
  } catch (error) {
    console.error("ERROR from Midtrans:", error.message);
  }
};

testMidtrans();
