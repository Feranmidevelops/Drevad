import LegalPageLayout from '../components/LegalPageLayout';

const h2 = 'text-lg font-semibold text-gray-900 mt-6 mb-2';
const p = 'leading-relaxed mb-3';
const ul = 'list-disc pl-5 space-y-1 mb-3';

export default function RefundPolicy() {
  return (
    <LegalPageLayout title="Refund Policy" lastUpdated="July 2026">
      <p className={p}>
        We want you to be happy with your order. This policy explains when you're entitled to a refund and how to
        request one.
      </p>

      <h2 className={h2}>1. Cancelling Before Shipment</h2>
      <p className={p}>
        If your order hasn't shipped yet, you can request a cancellation for a full refund. If you paid by card and
        haven't completed payment (for example, you closed the payment window), no charge was ever taken and no
        refund is needed - any stock reserved for that order is automatically released.
      </p>

      <h2 className={h2}>2. Eligibility for a Refund After Delivery</h2>
      <p className={p}>You may request a refund or replacement within 7 days of delivery if:</p>
      <ul className={ul}>
        <li>The item arrived damaged or defective;</li>
        <li>The item received is materially different from what you ordered;</li>
        <li>The order never arrived within a reasonable time and we're unable to locate it.</li>
      </ul>

      <h2 className={h2}>3. Non-Refundable Situations</h2>
      <ul className={ul}>
        <li>Change of mind after an order has already been delivered and used;</li>
        <li>Damage caused after delivery, through misuse or normal wear;</li>
        <li>Orders cancelled outside the terms of this policy.</li>
      </ul>

      <h2 className={h2}>4. How to Request a Refund</h2>
      <p className={p}>
        Contact us at support@drevad.com with your order number and the reason for your request. Please include a
        photo if the item arrived damaged or defective - it helps us resolve your request faster. We'll confirm
        whether your order qualifies and the next steps.
      </p>

      <h2 className={h2}>5. Refund Processing</h2>
      <p className={p}>
        Approved refunds for card payments are issued back to the original payment method via Paystack, and
        typically reflect within 5-10 business days depending on your bank. Approved refunds for pay-on-delivery
        orders that were never paid for don't require a monetary refund; if payment was already collected on
        delivery, we'll arrange the refund directly with you.
      </p>

      <h2 className={h2}>6. Contact Us</h2>
      <p className={p}>Questions about a refund? Reach us at support@drevad.com with your order number.</p>
    </LegalPageLayout>
  );
}
