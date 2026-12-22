import Link from "next/link";
import { Logo } from "@/components/ui/logo";

export function AuthShell({
  title,
  description,
  children,
  footer,
  audience,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  audience: "driver" | "admin";
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      {audience === "driver" ? (
        <aside className="relative hidden overflow-hidden bg-night lg:block">
          <img
            src="/images/taxi-portrait.webp"
            alt="A driver looking out of his car window, with a passenger in the back seat"
            width={720}
            height={874}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-night via-night/60 to-transparent" />
          <div className="relative flex h-full flex-col justify-between p-10">
            <Link href="/" aria-label="EasyTransit home" className="inline-block self-start rounded bg-white/95 px-3 py-2">
              <Logo className="h-7" />
            </Link>
            <div className="max-w-sm">
              <p className="font-heading text-3xl font-extrabold leading-tight text-white">Driver portal</p>
              <p className="mt-3 text-sm leading-6 text-night-200">
                Register your vehicle, get verified, then publish the journeys you are already making.
              </p>
            </div>
          </div>
        </aside>
      ) : (
        <aside className="hidden flex-col justify-between bg-night p-10 lg:flex">
          <Link href="/" aria-label="EasyTransit home" className="inline-block self-start">
            <Logo tone="light" className="h-8" />
          </Link>
          <div>
            <img
              src="/images/licence-check.webp"
              alt="A driver holding up his driver's licence"
              width={301}
              height={168}
              className="mb-8 rounded border border-night-600"
            />
            <p className="font-heading text-3xl font-extrabold leading-tight text-white">Administrator portal</p>
            <p className="mt-3 max-w-sm text-sm leading-6 text-night-200">
              Review driver documents and decide who can offer rides on the platform.
            </p>
          </div>
          <span />
        </aside>
      )}

      <main className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          <Link href="/" className="mb-8 inline-block lg:hidden" aria-label="EasyTransit home">
            <Logo />
          </Link>
          <h1 className="text-2xl font-extrabold">{title}</h1>
          {description && <p className="mt-1.5 text-sm text-ink-soft">{description}</p>}
          <div className="mt-6">{children}</div>
          {footer && <div className="mt-6 text-sm text-ink-soft">{footer}</div>}
        </div>
      </main>
    </div>
  );
}
