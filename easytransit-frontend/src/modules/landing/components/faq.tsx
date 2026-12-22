import { ChevronDown } from "lucide-react";

const ITEMS = [
  {
    q: "Who can drive with EasyTransit?",
    a: "Anyone with a vehicle, a driver's licence, an identity document and vehicle papers. You add these during sign-up, and an administrator reviews them before you can go online.",
  },
  {
    q: "Why do I need to be verified?",
    a: "Passengers should be able to trust the driver they ride with. An administrator checks every driver's documents and vehicle details before the driver can offer journeys.",
  },
  {
    q: "What happens if a document is rejected?",
    a: "You see the administrator's reason on your dashboard and documents page. Upload a replacement for the rejected document and your verification returns to the review queue.",
  },
  {
    q: "Can I go online before I am approved?",
    a: "No. Going online and publishing journeys unlock only after an administrator approves your verification.",
  },
  {
    q: "I forgot my password. What do I do?",
    a: "Use the Forgot password link on the log in page. You receive an email with a link to choose a new password.",
  },
  {
    q: "How do I get an administrator account?",
    a: "Administrator accounts are issued by the EasyTransit team. There is no public admin sign-up.",
  },
];

export function Faq() {
  return (
    <div className="divide-y divide-paper-300 border-y border-paper-300">
      {ITEMS.map((item) => (
        <details key={item.q} className="group py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-heading text-base font-bold text-night [&::-webkit-details-marker]:hidden">
            {item.q}
            <ChevronDown className="h-5 w-5 shrink-0 text-brand transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <p className="mt-3 max-w-3xl text-[15px] leading-7 text-ink-soft">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
