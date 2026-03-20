/**
 * GigShield Payout Simulator
 * Mock UPI / Razorpay payout for hackathon demo.
 * In production: integrate Razorpay Payout API or IMPS/UPI transfer.
 */

const simulatePayout = async (worker, claimAmount) => {
  // Simulate ~300ms network latency
  await new Promise((resolve) => setTimeout(resolve, 300));

  // Mock 98% success rate
  const success = Math.random() < 0.98;

  if (!success) {
    return { success: false, error: "UPI payout gateway timeout. Will retry." };
  }

  const reference = `GS${Date.now().toString().slice(-8)}`;
  const upiId = `${worker.mobile}@upi`;

  return {
    success: true,
    reference,
    upiId,
    amount: claimAmount,
    channel: "UPI",
    message: `₹${claimAmount} credited to ${upiId} successfully`,
    timestamp: new Date().toISOString(),
  };
};

module.exports = { simulatePayout };
