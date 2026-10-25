import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/LegalPage";
import { OPERATOR_NAME, SUPPORT_CONTACT, SUPPORT_EMAIL, SUPPORT_WA_LINK } from "@/lib/config";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Jukora" },
      { name: "description", content: "What data Jukora collects, why, and how it is protected." },
    ],
  }),
  component: Privacy,
});

function Privacy() {
  return (
    <LegalPage title="Privacy Policy" updated="22 October 2026">
      <p>
        Jukora is a fee tracking app for tuition teachers in India, run by {OPERATOR_NAME} in
        Bengaluru, Karnataka ("we", "us"). This policy explains what information we collect, why,
        and what choices you have. We keep it short and plain on purpose.
      </p>

      <h2>Information we collect</h2>
      <p>From tutors who sign up:</p>
      <ul>
        <li>
          Your email address and password (the password is stored securely by our login provider; we
          never see it).
        </li>
        <li>
          Your name, whether you are an independent tutor or a tuition centre, and your UPI ID if
          you choose to add it.
        </li>
        <li>
          Your Jukora subscription status, and payment screenshots you upload when paying for
          Jukora.
        </li>
      </ul>
      <p>Information you add about your students:</p>
      <ul>
        <li>
          Student names, parent names, parent WhatsApp numbers, subjects, batches, fees and joining
          dates.
        </li>
        <li>Fee payments you record and reminders you send.</li>
      </ul>
      <p>
        When a parent opens a payment link, we show them only your name and UPI ID. We do not
        collect any information from parents on that page, and the payment itself happens in their
        UPI app, not on Jukora.
      </p>
      <p>
        <b>Parents looking for a tutor.</b> Parents can search for tutors without an account. If
        they use "Request a tutor", we store their name, WhatsApp number and what they asked for
        (school or area, class, subject, budget and an optional note), only after they agree. We
        show the request to tutors on Jukora whose subjects and classes match, so those tutors can
        contact them on WhatsApp. Requests are deleted after 90 days.
      </p>
      <p>
        <b>Enquiries.</b> When a parent enquires from a tutor's page, we store their name, WhatsApp
        number and the details they enter, only after they agree, and show them only to that tutor.
        Enquiries are deleted 6 months after the tutor closes them, and in any case after 12 months.
      </p>
      <p>
        <b>Page views.</b> To show tutors how many people viewed their page, the browser keeps a
        random ID. We store only a one-way scrambled (hashed) version of it for two days, and only
        daily totals after that. We never store IP addresses for this.
      </p>
      <p>
        <b>Reviews.</b> A tutor can send a parent of a paying student a private review link. The
        review (rating, tags and text) is shown on the tutor's page without the parent's or child's
        name. The parent can edit or delete it for 30 days. We store only a scrambled (hashed) form
        of the link. Reviews with phone numbers or links, or that are reported several times, are
        checked by Jukora before they appear.
      </p>

      <h2>How we use it</h2>
      <ul>
        <li>
          To run Jukora for you: show your dashboard, prepare reminder and receipt messages, and
          track fees.
        </li>
        <li>To manage your subscription and verify payments you make to us.</li>
        <li>To contact you about your account, for example about a payment or a problem.</li>
      </ul>
      <p>
        We do not sell your data, show ads, or use your students' or parents' information for
        anything other than running Jukora for you.
      </p>

      <h2>WhatsApp messages</h2>
      <p>
        Jukora does not send messages itself. When you tap "Remind" or "Send receipt", Jukora opens
        WhatsApp on your phone with a prepared message, and you choose whether to send it. Those
        messages are then governed by WhatsApp's own terms and privacy policy.
      </p>

      <h2>Your responsibility for student and parent information</h2>
      <p>
        You decide what student and parent information to add. Please only add details of families
        you actually teach, and only use them to communicate about fees and tuition.
      </p>
      <p>
        <b>Parent consent.</b> Before adding a student, you must have the parent's agreement to keep
        their details in Jukora. Saving a student (or importing a list) is your confirmation that
        they agreed. Jukora records the date you confirmed it.
      </p>
      <p>
        <b>Public numbers.</b> Your public page can show the schools and areas your students come
        from and how long students stay with you. Students you add are counted, names are never
        shown, and a school or area appears only when two or more such students share it.
      </p>

      <h2>Who processes the data</h2>
      <p>
        We use trusted service providers to host the app and store data securely (cloud hosting and
        database services), and an email service to notify us about subscription payments. They
        process data only to provide those services to us.
      </p>

      <h2>How we protect it</h2>
      <ul>
        <li>
          Each tutor's data is separated at the database level, so one tutor can never see another
          tutor's students.
        </li>
        <li>All connections are encrypted (HTTPS).</li>
        <li>Payment screenshots are stored privately and are visible only to you and to us.</li>
      </ul>
      <p>
        No system is perfectly secure, but we take reasonable steps to keep your information safe.
      </p>

      <h2>How long we keep it</h2>
      <p>
        We keep your data while your account exists, including after a subscription ends, so nothing
        is lost if you come back. If you ask us to delete your account, we delete your account and
        all student, payment and reminder records within 30 days, except anything we must keep by
        law.
      </p>
      <p>
        Tutors can permanently delete a student at any time, even after their plan ends. This
        removes the student's details, fees and reminders. Jukora keeps only an anonymous list of
        the months that student was paid for (no name, phone number or other details), so that
        public retention numbers stay honest.
      </p>

      <h2>Your choices</h2>
      <ul>
        <li>You can view, edit, and correct your information in the app at any time.</li>
        <li>You can ask us for a copy of your data, or to delete your account and all its data.</li>
        <li>
          Parents who want their details removed can ask their tutor to delete them, or contact us
          directly.
        </li>
        <li>
          Parents can withdraw agreement to being counted in public numbers at any time by asking
          their tutor.
        </li>
      </ul>

      <h2>Children</h2>
      <p>
        Jukora is meant for tutors, who must be 18 or older. Student names are entered by tutors and
        are used only to track fees. Students and parents do not create accounts.
      </p>

      <h2>Changes</h2>
      <p>
        If we change this policy, we will update the date above, and tell you in the app if the
        change is significant.
      </p>

      <h2>Contact and grievances</h2>
      <p>
        For any privacy question, data request or complaint, contact {OPERATOR_NAME}: email{" "}
        <a className="font-semibold text-primary underline" href={`mailto:${SUPPORT_EMAIL}`}>
          {SUPPORT_EMAIL}
        </a>{" "}
        or{" "}
        <a
          className="font-semibold text-primary underline"
          href={SUPPORT_WA_LINK}
          target="_blank"
          rel="noreferrer"
        >
          {SUPPORT_CONTACT}
        </a>
        . We aim to reply within 7 days.
      </p>
    </LegalPage>
  );
}
