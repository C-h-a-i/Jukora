import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage } from "@/components/LegalPage";
import { fetchBillingEnabled, useBillingEnabled } from "@/lib/billing";
import { OPERATOR_NAME, PLAN_PRICE, SUPPORT_CONTACT, SUPPORT_EMAIL, SUPPORT_WA_LINK } from "@/lib/config";

export const Route = createFileRoute("/terms")({
  loader: async () => ({ billing: await fetchBillingEnabled() }),
  head: () => ({
    meta: [
      { title: "Terms of Service — FeeBook" },
      { name: "description", content: "The terms for using FeeBook." },
    ],
  }),
  component: Terms,
});

function Terms() {
  const billing = useBillingEnabled(Route.useLoaderData().billing);
  return (
    <LegalPage title="Terms of Service" updated="22 October 2026">
      <p>
        These terms are an agreement between you and {OPERATOR_NAME}, who runs FeeBook from Bengaluru, Karnataka
        ("we", "us"). By creating an account you agree to them. Please also read our{" "}
        <Link to="/privacy" className="font-semibold text-primary underline">
          Privacy Policy
        </Link>
        .
      </p>

      <h2>What FeeBook is</h2>
      <p>
        FeeBook helps tuition teachers keep track of fees, prepare WhatsApp reminders and receipts, and share a UPI
        payment link with parents. FeeBook is a record-keeping tool. It does not collect, hold or transfer fee money
        between parents and tutors: parents pay you directly through their own UPI app.
      </p>

      <h2>Your account</h2>
      <ul>
        <li>You must be 18 or older and give accurate details.</li>
        <li>Keep your password private. You are responsible for activity on your account.</li>
        <li>If you forget your password, contact us and we will help you regain access after confirming it is you.</li>
      </ul>

      {billing ? (
        <>
        <h2>Free trial and subscription</h2>
        <ul>
          <li>New accounts get a 7-day free trial with full access. No payment details are needed to start.</li>
          <li>
            After the trial, FeeBook costs ₹{PLAN_PRICE} per month, paid by UPI. Your paid month starts when we verify
            your payment.
          </li>
          <li>Subscriptions do not renew automatically. You pay again each month only if you want to continue.</li>
          <li>
            If you don't renew, your account becomes read-only: you can still see all your data, but can't add or change
            anything until you pay again.
          </li>
          <li>We may change the price in future. Any change applies from your next payment, and we will tell you first.</li>
        </ul>

        <h2>Refunds</h2>
        <ul>
          <li>You can try FeeBook free for 7 days before paying, so payments are generally non-refundable.</li>
          <li>
            If you were charged by mistake, paid twice, or paid but couldn't use FeeBook because of a problem on our side,
            contact us within 7 days and we will refund you to the same UPI account.
          </li>
          <li>If we reject a payment we couldn't verify, and you did pay, contact us with proof and we will sort it out.</li>
        </ul>
        </>
      ) : (
        <>
        <h2>Price</h2>
        <ul>
          <li>FeeBook is free to use right now. No payment details are needed.</li>
          <li>
            If we start charging, every existing account gets at least 30 more days of free use from that day, and the app
            will show how many days are left before you need to pay.
          </li>
          <li>
            If you then choose not to pay, your account becomes read-only: you can still see all your data, but can't add
            or change anything until you pay.
          </li>
        </ul>
        </>
      )}

      <h2>Fair use</h2>
      <p>You agree not to:</p>
      <ul>
        <li>add information about people you don't actually teach, or use parents' numbers for anything other than tuition;</li>
        <li>send harassing, misleading or abusive messages through reminders;</li>
        <li>try to access other users' data, get around the subscription, or interfere with the app's security;</li>
        <li>submit fake payment proof.</li>
      </ul>
      <p>We may suspend or close accounts that break these rules.</p>

      <h2>Your data</h2>
      <p>
        The information you add belongs to you. You can ask for a copy or ask us to delete it at any time, as explained
        in the Privacy Policy.
      </p>

      <h2>No guarantees</h2>
      <p>
        We work hard to keep FeeBook accurate and available, but it is provided "as is". We can't promise it will
        always be error-free or uninterrupted, and fee amounts, reminders and receipts are only as accurate as the
        information you enter. Please check important figures before relying on them.
      </p>

      <h2>Limit of liability</h2>
      <p>
        To the extent the law allows, we are not responsible for indirect losses, such as lost income, and our total
        liability to you for any claim is limited to the amount you paid us in the three months before the claim.
      </p>

      <h2>Closing your account</h2>
      <p>
        You can stop using FeeBook at any time and ask us to delete your account. We may close FeeBook or an account
        with reasonable notice, and if we close the service we will give you a way to download your data first.
      </p>

      <h2>Changes to these terms</h2>
      <p>
        We may update these terms. We will change the date above and tell you in the app about significant changes.
        Continuing to use FeeBook after that means you accept the updated terms.
      </p>

      <h2>Law and disputes</h2>
      <p>
        These terms are governed by the laws of India. Courts in Bengaluru, Karnataka have jurisdiction over any
        dispute. Please contact us first, though; most problems can be fixed with a conversation.
      </p>

      <h2>Contact</h2>
      <p>
        Email{" "}
        <a className="font-semibold text-primary underline" href={`mailto:${SUPPORT_EMAIL}`}>
          {SUPPORT_EMAIL}
        </a>{" "}
        or{" "}
        <a className="font-semibold text-primary underline" href={SUPPORT_WA_LINK} target="_blank" rel="noreferrer">
          {SUPPORT_CONTACT}
        </a>
        .
      </p>
    </LegalPage>
  );
}
