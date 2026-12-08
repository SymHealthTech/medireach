import { openDaysSummary } from "@/lib/timings";
import type { PublicDoctor } from "@/templates/types";

/** Questions and answers for a dentist's page (Zest t9, Coral t10); also the page's FAQ data. */
export function dentalFaqs(d: PublicDoctor): { q: string; a: string }[] {
  const c = d.clinics[0];
  const out: { q: string; a: string }[] = [];
  if (c) {
    const hours = openDaysSummary(c.timings).replace(/ \| /g, "; ");
    out.push({
      q: `Where does ${d.fullName} see patients?`,
      a: `${c.name}, ${c.fullAddress}.${
        d.clinics.length > 1
          ? ` Also at ${d.clinics
              .slice(1)
              .map((x) => (x.name.includes(x.area.name) ? x.name : `${x.name}, ${x.area.name}`))
              .join(" and ")}.`
          : ""
      }`,
    });
    if (hours) out.push({ q: "What are the clinic timings?", a: `${c.name}: ${hours}.${c.appointmentNote ? ` ${c.appointmentNote}` : ""}` });
  }
  out.push({
    q: "How do I book an appointment?",
    a: "Send a request with the form on this page and the clinic will call you back to fix a time. You can also call or WhatsApp the clinic.",
  });
  out.push({
    q: "How often should I have a dental check-up?",
    a: "Usually every six months, or as your dentist advises. Children should have their first check-up when the first tooth comes in, or by their first birthday.",
  });
  out.push({
    q: "What should I do if a tooth is knocked out?",
    a: "Pick it up by the top, not the root. If it is dirty, rinse it briefly in milk or clean water without scrubbing, and keep it in milk. Get to a dentist as soon as you can, within the hour if possible. Milk teeth are not put back.",
  });
  out.push({
    q: "What should I bring to my visit?",
    a: "Earlier X-rays and treatment papers if you have them, and a list of the medicines you take, especially blood thinners or medicines for diabetes, blood pressure or bones.",
  });
  if (c && typeof c.fee === "number")
    out.push({ q: "What is the consultation fee?", a: `The consultation fee at ${c.name} is ₹${c.fee.toLocaleString("en-IN")}. Treatment is charged separately, and the cost is explained before it starts.` });
  if (d.languages.length) out.push({ q: `Which languages does ${d.fullName} speak?`, a: `${d.languages.join(", ")}.` });
  return out;
}
