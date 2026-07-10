import LegalPageLayout from '../components/LegalPageLayout';

const h2 = 'text-lg font-semibold text-gray-900 mt-6 mb-2';
const p = 'leading-relaxed mb-3';
const ul = 'list-disc pl-5 space-y-1 mb-3';

export default function TermsOfService() {
  return (
    <LegalPageLayout title="Terms of Service" lastUpdated="July 2026">
      <p className={p}>
        These Terms of Service ("Terms") govern your use of Drevad (the "Site") and any purchase you make through it.
        By creating an account, browsing, or placing an order on Drevad, you agree to these Terms. If you do not
        agree, please do not use the Site.
      </p>

      <h2 className={h2}>1. Accounts</h2>
      <p className={p}>
        You must provide accurate information when creating an account and are responsible for keeping your login
        credentials secure. You're responsible for all activity that happens under your account. Let us know
        immediately if you suspect unauthorized access.
      </p>

      <h2 className={h2}>2. Products and Pricing</h2>
      <p className={p}>
        We make reasonable efforts to display accurate pricing, descriptions, and images, but errors can occur. We
        reserve the right to correct pricing or listing errors, cancel affected orders, and refund any payment
        already taken for them. All prices are shown in Nigerian Naira (₦) and are subject to change without notice.
      </p>

      <h2 className={h2}>3. Orders and Payment</h2>
      <p className={p}>
        Placing an order is an offer to purchase, which we may accept or decline (for example, if a product is out
        of stock or we suspect fraud). Card payments are processed securely through Paystack - we do not receive or
        store your full card details. Pay-on-delivery orders are payable in cash or another method agreed with the
        delivery courier at the time of delivery.
      </p>

      <h2 className={h2}>4. Shipping and Delivery</h2>
      <p className={p}>
        Delivery times shown at checkout are estimates, not guarantees. Risk of loss for a product passes to you
        once it has been delivered to the address provided at checkout.
      </p>

      <h2 className={h2}>5. Cancellations, Returns, and Refunds</h2>
      <p className={p}>
        Cancellation and refund eligibility are described in our <a href="/refund-policy" className="text-teal-600 hover:text-teal-700 font-medium">Refund Policy</a>,
        which forms part of these Terms.
      </p>

      <h2 className={h2}>6. Acceptable Use</h2>
      <p className={p}>You agree not to:</p>
      <ul className={ul}>
        <li>Use the Site for any unlawful purpose or to defraud us or another user;</li>
        <li>Attempt to gain unauthorized access to any part of the Site, other accounts, or our systems;</li>
        <li>Interfere with or disrupt the Site's operation (including scraping, spamming, or overloading it);</li>
        <li>Submit false, misleading, or fraudulent order or payment information.</li>
      </ul>

      <h2 className={h2}>7. Intellectual Property</h2>
      <p className={p}>
        All content on the Site - including text, graphics, logos, and product images - is owned by or licensed to
        Drevad and may not be copied, reproduced, or used without our permission.
      </p>

      <h2 className={h2}>8. Limitation of Liability</h2>
      <p className={p}>
        To the fullest extent permitted by law, Drevad is not liable for any indirect, incidental, or consequential
        damages arising from your use of the Site or products purchased through it. Our total liability for any
        claim is limited to the amount you paid for the order giving rise to that claim.
      </p>

      <h2 className={h2}>9. Changes to These Terms</h2>
      <p className={p}>
        We may update these Terms from time to time. Continuing to use the Site after changes are posted means you
        accept the updated Terms.
      </p>

      <h2 className={h2}>10. Governing Law</h2>
      <p className={p}>These Terms are governed by the laws of the Federal Republic of Nigeria.</p>

      <h2 className={h2}>11. Contact Us</h2>
      <p className={p}>Questions about these Terms? Reach us at support@drevad.com.</p>
    </LegalPageLayout>
  );
}
