import type { Metadata } from "next";
import { PageIntro, Prose } from "@/components/marketing/PageIntro";
import { INQUIRY_NOTE_MAX, INQUIRY_RETENTION_DAYS } from "@/lib/inquiries";
import { RETENTION_YEARS as APPOINTMENT_RETENTION_YEARS } from "@/lib/appointments/constants";
import { absUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Privacy policy – MediReach" },
  description:
    "What MediReach collects from doctors, clinics, hospitals and patients who send appointment requests, why, who can see it, how long we keep it, and how to use your rights (DPDP Act 2023).",
  alternates: { canonical: absUrl("/privacy") },
};

const UPDATED = "30 December 2026";
const RETENTION_MONTHS = Math.round(INQUIRY_RETENTION_DAYS / 30.4);

/**
 * Privacy policy. Must match what the code does: appointment requests
 * (models/Inquiry.ts: fields, TTL retention), who can read them (the owner's
 * dashboard; super admins via /admin/requests, audit-logged; never sales
 * executives), the appointment system (models/Patient.ts, Appointment.ts:
 * no medical data, RETENTION_YEARS, emailed copies in lib/appointments/job.ts),
 * payments by UPI outside the site, backups (BACKUP.md), Google Analytics on
 * MediReach's own public pages only (lib/analytics.ts).
 */
export default function PrivacyPage() {
  const email = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@medireach.co.in";
  const mail = (
    <a className="font-semibold text-ink underline" href={`mailto:${email}`}>
      {email}
    </a>
  );
  return (
    <main>
      <PageIntro eyebrow="Privacy" title="Privacy policy">
        <p>
          Last updated {UPDATED}. Written to follow India&apos;s Digital Personal Data Protection Act, 2023 and the rules made under it. MediReach is
          run by Sym HealthTech, Pune, which is the data fiduciary for the personal data described here, except where this policy says otherwise.
        </p>
      </PageIntro>
      <Prose>
        <section>
          <h2>Who this policy covers</h2>
          <ul>
            <li>Doctors, clinics and hospitals who order or use a MediReach website and visiting card.</li>
            <li>People who contact MediReach through our forms, by phone, email or WhatsApp.</li>
            <li>Patients and visitors who send an appointment request through a website we host.</li>
          </ul>
        </section>

        <section>
          <h2>What we collect</h2>
          <ul>
            <li>
              <strong>From doctors, clinics and hospitals:</strong> the details you give us for your website (names, photos, qualifications,
              registration, clinics, timings, contact numbers and links), your login email, and records of your orders and payments.
            </li>
            <li>
              <strong>From people who contact us:</strong> the name, phone number and message you send through our forms or on WhatsApp.
            </li>
            <li>
              <strong>From patients who send an appointment request:</strong> your name, mobile number, email if you give it, the clinic or doctor
              you would like to see, your preferred date and time, and a short note of up to {INQUIRY_NOTE_MAX} characters if you add one. See
              &quot;Appointment requests&quot; below.
            </li>
            <li>
              <strong>When you tap a WhatsApp button:</strong> only which button was tapped and when. No name, number or device identifier.
            </li>
            <li>
              <strong>Visit statistics:</strong> on MediReach&apos;s own public pages, Google Analytics records which pages are opened, clicks
              and use of forms, the type of device and browser, and the approximate location. See &quot;Cookies&quot; below.
            </li>
            <li>
              <strong>Security logs:</strong> IP addresses, used briefly to stop abuse such as repeated login attempts, and a record of who in our team
              changed or opened what.
            </li>
          </ul>
          <p>
            We don&apos;t collect medical records, reports, prescriptions or diagnoses, and we don&apos;t use advertising cookies.
          </p>
        </section>

        <section>
          <h2>Appointment requests from patients</h2>
          <p>
            Doctor, clinic and hospital websites on MediReach have a form to ask for an appointment. When you send one:
          </p>
          <ul>
            <li>
              <strong>Who it is for:</strong> the doctor, clinic or hospital whose website you used. They decide how to reply to it. MediReach
              stores the request and delivers it to them on their behalf.
            </li>
            <li>
              <strong>Why:</strong> only so that they can call or message you about your appointment. We don&apos;t use it for marketing, never
              sell it, never share it with other doctors, and never show it on any public page.
            </li>
            <li>
              <strong>What to share:</strong> only what is needed to arrange the appointment. Please don&apos;t write medical reports, test results
              or detailed symptoms in the note.
            </li>
            <li>
              <strong>Your consent:</strong> you give it by ticking the box on the form. You can withdraw it at any time by asking the clinic or
              writing to us; the request is then deleted.
            </li>
            <li>
              <strong>Who can see it:</strong> the doctor, clinic or hospital, in their own logged-in dashboard and by email. Within MediReach, only
              super administrators can open a request, and only when needed to fix a support or technical problem for that website. Patient
              details are hidden in our dashboard until a request is opened, and every opening is logged with the name of the person and the
              time. Our sales staff cannot see appointment requests.
            </li>
            <li>
              <strong>How long:</strong> requests are deleted automatically {RETENTION_MONTHS} months after they are sent, sooner if you or the
              clinic ask us, and together with the clinic&apos;s website if it is deleted. Encrypted backups may hold a copy for up to 90 more days.
            </li>
            <li>
              <strong>Children:</strong> if the appointment is for a child under 18, a parent or guardian should send the request.
            </li>
          </ul>
        </section>

        <section>
          <h2>Appointment system for doctors, clinics and hospitals</h2>
          <p>
            Doctors, clinics and hospitals on MediReach can run their daily appointment queue in their logged-in dashboard. MediReach stores
            these records for them, as their data processor. When you visit one of them:
          </p>
          <ul>
            <li>
              <strong>What is kept:</strong> your name, age, gender, a short address (area or village), mobile number, the day and what the
              visit was for (for example consultation or follow-up), and the fee paid. No medical information is ever kept: no symptoms,
              diagnoses, prescriptions or reports.
            </li>
            <li>
              <strong>Website requests:</strong> an appointment request from the clinic&apos;s website is added to their queue for the day you
              asked for, with your name and mobile number only.
            </li>
            <li>
              <strong>Who can see it:</strong> the doctor, clinic or hospital, and receptionist logins they create (who see only the queue and
              patient search). MediReach staff and sales staff do not use it.
            </li>
            <li>
              <strong>How long:</strong> {APPOINTMENT_RETENTION_YEARS} years from the visit, then deleted automatically. Each month, each
              January and before any deletion, the doctor, clinic or hospital is emailed a copy of their own records so they can keep them
              in their clinic files.
            </li>
          </ul>
        </section>

        <section>
          <h2>Why we use your data</h2>
          <ul>
            <li>To build, publish and host websites and visiting cards, which are public by design.</li>
            <li>To deliver appointment requests to the doctor, clinic or hospital they were sent to.</li>
            <li>To reply when you ask us to call you back, and to send form confirmations, previews, invoices and service messages.</li>
            <li>To keep the service secure and to meet legal and tax obligations.</li>
          </ul>
          <p>We use your data only with your consent or where the law allows, and never sell it.</p>
        </section>

        <section>
          <h2>Payments</h2>
          <p>
            We don&apos;t take payments on our website. Doctors, clinics and hospitals pay by UPI, to the UPI ID or number we send with their
            preview. We record the amount, date, payment mode and reference to issue invoices; we never see or store card or bank login details.
          </p>
        </section>

        <section>
          <h2>Cookies</h2>
          <p>
            We set a cookie when you log in, to keep you signed in. Preferences in the dashboard (such as dark mode) are stored in a cookie on
            your own device.
          </p>
          <p>
            MediReach&apos;s own public pages also use Google Analytics cookies (their names start with &quot;_ga&quot;, and they last up to 2
            years) to count visits and see which pages are useful. We don&apos;t use them for advertising. The logged-in dashboards and the
            websites we host for doctors, clinics and hospitals don&apos;t use Google Analytics. You can block or delete these cookies in your
            browser, and every page still works.
          </p>
        </section>

        <section>
          <h2>Who processes data for us</h2>
          <ul>
            <li>MongoDB Atlas — database hosting.</li>
            <li>Vercel — website hosting.</li>
            <li>Cloudinary — storing and resizing photos for websites.</li>
            <li>Resend — sending emails such as login links, form confirmations and appointment request notifications.</li>
            <li>Google Analytics — visit statistics for MediReach&apos;s own public pages.</li>
            <li>GitHub — storing our encrypted nightly database backups.</li>
          </ul>
          <p>
            These providers process data only on our instructions. Some may store data outside India, with the protections the law requires. When
            you message us on WhatsApp, WhatsApp&apos;s own privacy policy applies to that chat.
          </p>
        </section>

        <section>
          <h2>How we protect it</h2>
          <ul>
            <li>Every page and dashboard is served over an encrypted connection.</li>
            <li>Our team can see only what their role needs, and dashboard actions are logged.</li>
            <li>Database backups are encrypted, and kept for 30 days (weekly backups for 90 days).</li>
          </ul>
          <p>If a breach affects your personal data, we will tell you and the Data Protection Board of India as the law requires.</p>
        </section>

        <section>
          <h2>How long we keep it</h2>
          <ul>
            <li>Website details: while your website is live, and up to 30 days after you ask us to remove it.</li>
            <li>Appointment requests: {RETENTION_MONTHS} months after they are sent, then deleted automatically.</li>
            <li>Appointment-system records (queue, patients and fees): {APPOINTMENT_RETENTION_YEARS} years from the visit, then deleted automatically after a final copy is emailed to the doctor or clinic.</li>
            <li>Enquiries sent to MediReach: up to 2 years, or less if you ask us to delete them.</li>
            <li>Invoices and payment records: as long as tax law requires.</li>
            <li>Security logs: up to 90 days for IP addresses; records of who opened appointment requests are kept for as long as needed to show how they were accessed.</li>
          </ul>
        </section>

        <section>
          <h2>Your rights</h2>
          <p>You can ask us to:</p>
          <ul>
            <li>show you the personal data we hold about you;</li>
            <li>correct or update it;</li>
            <li>delete it, and remove your website;</li>
            <li>withdraw consent you gave earlier;</li>
            <li>name someone to exercise these rights for you if you can&apos;t.</li>
          </ul>
          <p>
            Write to {mail}. Patients can also ask the doctor, clinic or hospital they contacted. We reply within 7 days and complete requests within 30
            days.
          </p>
        </section>

        <section>
          <h2>Grievances</h2>
          <p>
            If you have a complaint about how we handle your data, write to our grievance contact at {mail} (Sym HealthTech, Pune, Maharashtra). If
            you are not satisfied with our response, you can approach the Data Protection Board of India.
          </p>
        </section>

        <section>
          <h2>Changes</h2>
          <p>If we change this policy, we update this page and the date above.</p>
        </section>
      </Prose>
    </main>
  );
}
