import LegalPageLayout from '../components/LegalPageLayout';

const h2 = 'text-lg font-semibold text-gray-900 mt-6 mb-2';
const p = 'leading-relaxed mb-3';
const ul = 'list-disc pl-5 space-y-1 mb-3';

export default function PrivacyPolicy() {
  return (
    <LegalPageLayout title="Privacy Policy" lastUpdated="July 2026">
      <p className={p}>
        This Privacy Policy explains what information Drevad collects, how we use it, and the choices you have. By
        using the Site, you agree to the collection and use of information as described here.
      </p>

      <h2 className={h2}>1. Information We Collect</h2>
      <p className={p}>We collect information you provide directly, including:</p>
      <ul className={ul}>
        <li>Account details: name, email address, and password (stored as a secure hash, never in plain text);</li>
        <li>Order details: delivery name, phone number, address, and email for each order you place;</li>
        <li>Anything you submit yourself, such as product reviews.</li>
      </ul>
      <p className={p}>
        We also collect some information automatically, such as basic technical data (browser type, device
        information) needed to keep the Site running securely.
      </p>

      <h2 className={h2}>2. Payment Information</h2>
      <p className={p}>
        Card payments are processed by Paystack, a licensed payment processor. Drevad does not receive or store your
        full card number, expiry date, or CVV - that information is handled entirely within Paystack's secure
        payment page. We only receive confirmation of whether a payment succeeded and a transaction reference.
      </p>

      <h2 className={h2}>3. How We Use Your Information</h2>
      <ul className={ul}>
        <li>To create and manage your account;</li>
        <li>To process, fulfil, and deliver your orders, and keep you updated on their status;</li>
        <li>To send account-related emails (password resets, order confirmations, shipping/delivery updates);</li>
        <li>To maintain the security of the Site and prevent fraud;</li>
        <li>To improve the Site and the products/categories we offer.</li>
      </ul>

      <h2 className={h2}>4. Sharing Your Information</h2>
      <p className={p}>We do not sell your personal information. We share it only where necessary to run the Site:</p>
      <ul className={ul}>
        <li>With Paystack, to process payments;</li>
        <li>With our hosting and email infrastructure providers, solely to operate the Site and send you order/account emails;</li>
        <li>Where required by law or to protect our legal rights.</li>
      </ul>

      <h2 className={h2}>5. Data Security</h2>
      <p className={p}>
        We use industry-standard measures to protect your data, including encrypted password storage, short-lived
        authentication tokens, and encrypted connections (HTTPS) between your browser and our servers. No system is
        completely immune to risk, but we work to keep your information secure.
      </p>

      <h2 className={h2}>6. Data Retention</h2>
      <p className={p}>
        We retain account and order information for as long as your account is active or as needed to comply with
        legal, tax, and accounting obligations. You can request deletion of your account as described below.
      </p>

      <h2 className={h2}>7. Your Rights</h2>
      <p className={p}>
        You can review and update your account information at any time from your Account page. To request a copy of
        your data or deletion of your account, contact us at support@drevad.com.
      </p>

      <h2 className={h2}>8. Children's Privacy</h2>
      <p className={p}>The Site is not directed at children under 18, and we do not knowingly collect information from them.</p>

      <h2 className={h2}>9. Changes to This Policy</h2>
      <p className={p}>We may update this Privacy Policy from time to time. Material changes will be reflected by an updated "Last updated" date above.</p>

      <h2 className={h2}>10. Contact Us</h2>
      <p className={p}>Questions about this Privacy Policy? Reach us at support@drevad.com.</p>
    </LegalPageLayout>
  );
}
