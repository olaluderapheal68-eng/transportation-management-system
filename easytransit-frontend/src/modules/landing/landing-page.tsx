import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { LinkButton } from "@/components/ui/button";
import { LandingHeader } from "./components/landing-header";
import { Faq } from "./components/faq";

const FACTS = [
  { title: "Every driver is checked", text: "An administrator reviews licence, identity document and vehicle papers before a driver can go online." },
  { title: "Your seats, your fare", text: "Offer up to the passenger seats your vehicle has and set the fare per seat yourself." },
  { title: "Online when you choose", text: "Go online to take passengers and offline when you are done. Your location is only kept while you are online." },
];

const STEPS = [
  { title: "Create your account", text: "Sign up with your name, email and a password." },
  { title: "Add your vehicle", text: "Enter your plate number and passenger seats, and upload two photographs." },
  { title: "Upload your documents", text: "Driver's licence, identity document and vehicle papers." },
  { title: "Get verified", text: "An administrator reviews each document. If something is wrong you see the reason and can upload a replacement." },
  { title: "Publish a journey", text: "Mark your start and destination, check the calculated route, then set seats, fare and departure time." },
];

const REASONS = [
  { title: "Every driver is reviewed", text: "Passengers should know who they are riding with. No driver can go online until an administrator has approved their documents and vehicle." },
  { title: "Built on trips already being made", text: "Drivers publish the journey they are taking anyway. The route is calculated for you, so everyone sees a real path, distance and travel time." },
  { title: "Clear control for drivers", text: "You decide how many seats to offer, what each seat costs and when you leave. You can go offline at any time." },
];

export function LandingPage() {
  const year = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-paper">
      <a
        href="#main"
        className="sr-only z-50 rounded bg-night px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>

      <LandingHeader />

      <main id="main">
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-10 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:pb-20 lg:pt-16">
          <div className="lg:col-span-6">
            <p className="text-sm font-bold text-brand">Route-sharing transport</p>
            <h1 className="mt-3 text-[2.5rem] font-extrabold leading-[1.06] sm:text-5xl lg:text-[3.4rem]">
              Already driving somewhere? Take passengers with you.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-ink-soft">
              Publish the trip you are making, set your seats and fare, and passengers heading the same way can find
              you. Every driver is verified by an administrator first.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <LinkButton href="/driver/register" className="px-6 py-3.5 text-base">
                Become a driver
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </LinkButton>
              <LinkButton href="/driver/login" variant="secondary" className="px-6 py-3.5 text-base">
                Driver log in
              </LinkButton>
            </div>
            <p className="mt-4 text-sm text-ink-soft">
              Part of the team?{" "}
              <Link href="/admin/login" className="font-semibold text-brand hover:underline">
                Administrator log in
              </Link>
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-md">
              <img
                src="/images/hero-driver.webp"
                alt="A smiling driver at the wheel with two passengers behind him"
                width={736}
                height={385}
                fetchPriority="high"
                className="aspect-[5/4] w-full object-cover object-[42%_50%]"
              />
              <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded bg-white px-3 py-2 text-sm font-semibold text-night shadow">
                <ShieldCheck className="h-4 w-4 text-brand" aria-hidden="true" />
                Verified by an administrator
              </div>
            </div>
          </div>
        </section>

        {/* Facts */}
        <section className="bg-night text-white">
          <div className="mx-auto grid max-w-6xl divide-y divide-night-600 px-4 sm:px-8 md:grid-cols-3 md:divide-x md:divide-y-0">
            {FACTS.map((fact, index) => (
              <div key={fact.title} className="py-7 md:px-8 md:first:pl-0 md:last:pr-0">
                <p className="font-heading text-sm font-extrabold text-leaf">0{index + 1}</p>
                <h2 className="mt-1 font-heading text-lg font-bold text-white">{fact.title}</h2>
                <p className="mt-1.5 text-sm leading-6 text-night-200">{fact.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-20 mx-auto max-w-6xl px-4 py-16 sm:px-8 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className="text-sm font-bold text-brand">How it works for drivers</p>
              <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">From sign-up to your first journey</h2>
              <p className="mt-4 text-ink-soft">
                Verification protects passengers and other drivers, so it comes before anything else. Once you are
                approved you can go online and publish.
              </p>
              <img
                src="/images/driver-cap.webp"
                alt="A young driver smiling from the driver's seat of his car"
                width={626}
                height={417}
                loading="lazy"
                className="mt-8 aspect-[3/2] w-full max-w-md rounded-md object-cover"
              />
            </div>

            <ol className="lg:col-span-7">
              {STEPS.map((step, index) => {
                const last = index === STEPS.length - 1;
                return (
                  <li key={step.title} className="relative flex gap-5 pb-9 last:pb-0">
                    {!last && (
                      <span aria-hidden="true" className="absolute left-[17px] top-10 h-[calc(100%-1.5rem)] w-[3px] rounded-full bg-brand" />
                    )}
                    <span
                      aria-hidden="true"
                      className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand font-heading text-sm font-extrabold text-white"
                    >
                      {index + 1}
                    </span>
                    <div className="pt-1">
                      <h3 className="font-heading text-lg font-bold">{step.title}</h3>
                      <p className="mt-1 max-w-lg text-[15px] leading-7 text-ink-soft">{step.text}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* Why */}
        <section id="why" className="scroll-mt-20 border-y border-paper-300 bg-white">
          <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:py-24">
            <div className="lg:col-span-7">
              <p className="text-sm font-bold text-brand">Why EasyTransit</p>
              <h2 className="mt-2 max-w-xl text-3xl font-extrabold sm:text-4xl">
                Long waits and unknown drivers are the problem. Routes and verification are the answer.
              </h2>
              <ul className="mt-10 divide-y divide-paper-300 border-y border-paper-300">
                {REASONS.map((reason) => (
                  <li key={reason.title} className="py-6">
                    <h3 className="font-heading text-lg font-bold">{reason.title}</h3>
                    <p className="mt-1.5 max-w-xl text-[15px] leading-7 text-ink-soft">{reason.text}</p>
                  </li>
                ))}
              </ul>
            </div>
            <figure className="lg:col-span-5">
              <img
                src="/images/roadside.webp"
                alt="Three people standing by the roadside waiting for transport"
                width={736}
                height={779}
                loading="lazy"
                className="aspect-[4/4.2] w-full rounded-md object-cover"
              />
              <figcaption className="mt-3 text-sm text-ink-soft">
                Waiting by the roadside is the everyday problem EasyTransit starts from.
              </figcaption>
            </figure>
          </div>
        </section>

        {/* Portals */}
        <section id="portals" className="scroll-mt-20 bg-night text-white">
          <div className="mx-auto grid max-w-6xl gap-0 px-4 sm:px-8 lg:grid-cols-2">
            <div className="py-14 lg:pr-12">
              <img
                src="/images/driver-thumbs.webp"
                alt="A driver giving a thumbs up from inside his car"
                width={626}
                height={417}
                loading="lazy"
                className="mb-8 aspect-[16/9] w-full max-w-sm rounded object-cover"
              />
              <h2 className="text-3xl font-extrabold text-white">Drivers</h2>
              <p className="mt-3 max-w-md text-[15px] leading-7 text-night-200">
                Register your vehicle, get verified and publish the journeys you are making. Already registered? Log in
                to check your verification or create a journey.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <LinkButton href="/driver/register" variant="accent">Sign up as a driver</LinkButton>
                <LinkButton href="/driver/login" variant="secondary">Driver log in</LinkButton>
              </div>
            </div>

            <div className="border-t border-night-600 py-14 lg:border-l lg:border-t-0 lg:pl-12">
              <img
                src="/images/licence-check.webp"
                alt="A driver holding up his driver's licence"
                width={301}
                height={168}
                loading="lazy"
                className="mb-8 rounded"
              />
              <h2 className="text-3xl font-extrabold text-white">Administrators</h2>
              <p className="mt-3 max-w-md text-[15px] leading-7 text-night-200">
                Review driver documents, approve or reject verification requests, and give drivers clear feedback.
              </p>
              <div className="mt-7">
                <LinkButton href="/admin/login" variant="secondary">Administrator log in</LinkButton>
              </div>
              <p className="mt-4 max-w-md text-xs text-night-300">
                Administrator accounts are issued by the EasyTransit team, so there is no public sign-up.
              </p>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-20 mx-auto max-w-4xl px-4 py-16 sm:px-8 lg:py-24">
          <h2 className="text-3xl font-extrabold sm:text-4xl">Frequently asked questions</h2>
          <div className="mt-8">
            <Faq />
          </div>
        </section>

        {/* Closing call to action */}
        <section className="bg-brand text-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-8 px-4 py-14 sm:px-8">
            <img
              src="/images/driver-phone.webp"
              alt="A driver showing a map on his phone"
              width={236}
              height={157}
              loading="lazy"
              className="rounded"
            />
            <div className="min-w-[16rem] flex-1">
              <h2 className="text-3xl font-extrabold text-white">Ready to publish your first journey?</h2>
              <p className="mt-2 max-w-lg text-brand-100">
                Create your driver account. Verification starts as soon as you upload your documents.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <LinkButton href="/driver/register" variant="secondary" className="px-6 py-3.5 text-base">
                Sign up as a driver
              </LinkButton>
              <LinkButton href="/driver/login" variant="accent" className="px-6 py-3.5 text-base">
                Log in
              </LinkButton>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-night-900 text-night-200">
        <div className="mx-auto flex max-w-6xl flex-wrap items-start justify-between gap-8 px-4 py-10 sm:px-8">
          <div>
            <Logo tone="light" variant="full" className="h-12" />
            <p className="mt-3 max-w-xs text-sm">Route-sharing transportation connecting drivers and passengers.</p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-12 gap-y-2 text-sm sm:grid-cols-3">
            <Link href="/driver/register" className="hover:text-white">Driver sign up</Link>
            <Link href="/driver/login" className="hover:text-white">Driver log in</Link>
            <Link href="/admin/login" className="hover:text-white">Administrator log in</Link>
            <a href="#how-it-works" className="hover:text-white">How it works</a>
            <a href="#why" className="hover:text-white">Why EasyTransit</a>
            <a href="#faq" className="hover:text-white">FAQ</a>
          </nav>
        </div>
        <div className="border-t border-night-700 px-4 py-4 text-center text-xs sm:px-8">
          &copy; {year} EasyTransit. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
