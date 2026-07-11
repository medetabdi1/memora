import Link from "next/link";
import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import {
  Camera,
  Clock,
  QrCode,
  Sparkles,
  Upload,
  Heart,
} from "lucide-react";

export default function HomePage() {
  return (
    <>
      <header className="border-b border-stone-200/80 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="font-serif text-xl font-semibold text-stone-900">
            Memora
          </Link>
          <nav className="flex items-center gap-4">
            <Show when="signed-out">
              <SignInButton mode="modal">
                <Button variant="ghost" size="sm">
                  Sign in
                </Button>
              </SignInButton>
              <Link href="/dashboard/new">
                <Button size="sm">Get started</Button>
              </Link>
            </Show>
            <Show when="signed-in">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm">
                  Dashboard
                </Button>
              </Link>
              <UserButton />
            </Show>
          </nav>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden px-6 py-24 text-center">
          <div className="absolute inset-0 bg-gradient-to-b from-amber-50/80 to-stone-50" />
          <div className="relative mx-auto max-w-3xl">
            <p className="text-sm font-medium uppercase tracking-widest text-amber-700">
              Wedding photo sharing, reimagined
            </p>
            <h1 className="mt-4 font-serif text-5xl font-semibold leading-tight text-stone-900 md:text-6xl">
              Every guest.
              <br />
              Every memory.
              <br />
              <span className="text-amber-700">One QR code.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-lg text-stone-600">
              Guests scan, upload, and done — no app, no login. You get every
              photo organized into a beautiful timeline by tomorrow morning.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/dashboard/new">
                <Button size="lg">Create your event free</Button>
              </Link>
              <Link href="#how-it-works">
                <Button variant="outline" size="lg">
                  See how it works
                </Button>
              </Link>
            </div>
            <p className="mt-4 text-sm text-stone-500">
              Free trial · 50 uploads · No credit card
            </p>
          </div>
        </section>

        <section id="how-it-works" className="px-6 py-20">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-center font-serif text-3xl font-semibold text-stone-900">
              Three steps. Fifteen seconds for guests.
            </h2>
            <div className="mt-14 grid gap-8 md:grid-cols-3">
              {[
                {
                  icon: QrCode,
                  title: "Print your QR code",
                  desc: "Place it on tables, the bar, and your programs. One scan opens the upload page instantly.",
                },
                {
                  icon: Upload,
                  title: "Guests upload in seconds",
                  desc: "No app download. No account. Choose photos from camera roll and upload. Works offline with auto-retry.",
                },
                {
                  icon: Sparkles,
                  title: "AI organizes your story",
                  desc: "Photos auto-group into Ceremony, Reception, Dancing — your wedding timeline, built automatically.",
                },
              ].map((step) => (
                <div
                  key={step.title}
                  className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-stone-200/80"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                    <step.icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-stone-900">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-stone-600">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-white px-6 py-20">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-center font-serif text-3xl font-semibold text-stone-900">
              Why couples choose Memora
            </h2>
            <div className="mt-14 grid gap-6 sm:grid-cols-2">
              {[
                {
                  icon: Camera,
                  title: "10× more guest photos",
                  desc: "Browser-based uploads get 65–80% participation vs 15–25% for app-based tools.",
                },
                {
                  icon: Clock,
                  title: "Timeline, not folders",
                  desc: "EXIF timestamps auto-build your wedding story — Ceremony, Cocktails, Reception, Dancing.",
                },
                {
                  icon: Heart,
                  title: "Works for every guest",
                  desc: "Grandma-friendly. Offline retry when venue WiFi fails. SMS link backup coming soon.",
                },
                {
                  icon: Sparkles,
                  title: "Best photos, not all photos",
                  desc: "AI blur detection and duplicate grouping — see your best 300, not 6,000 dumps.",
                },
              ].map((feature) => (
                <div
                  key={feature.title}
                  className="flex gap-4 rounded-2xl border border-stone-200 p-6"
                >
                  <feature.icon className="h-6 w-6 shrink-0 text-amber-700" />
                  <div>
                    <h3 className="font-semibold text-stone-900">
                      {feature.title}
                    </h3>
                    <p className="mt-1 text-sm text-stone-600">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-6 py-20">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="font-serif text-3xl font-semibold text-stone-900">
              Simple pricing
            </h2>
            <div className="mt-10 grid gap-6 sm:grid-cols-3">
              {[
                { name: "Trial", price: "Free", uploads: "50 uploads", highlight: false },
                { name: "Essential", price: "$49", uploads: "Unlimited photos", highlight: true },
                { name: "Premium", price: "$79", uploads: "+ Video & AI curation", highlight: false },
              ].map((plan) => (
                <div
                  key={plan.name}
                  className={`rounded-2xl p-6 ${
                    plan.highlight
                      ? "bg-amber-700 text-white ring-2 ring-amber-700"
                      : "bg-white ring-1 ring-stone-200"
                  }`}
                >
                  <p className="font-medium">{plan.name}</p>
                  <p className="mt-2 font-serif text-3xl font-semibold">
                    {plan.price}
                  </p>
                  <p
                    className={`mt-2 text-sm ${
                      plan.highlight ? "text-amber-100" : "text-stone-500"
                    }`}
                  >
                    {plan.uploads}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-amber-700 px-6 py-16 text-center text-white">
          <h2 className="font-serif text-3xl font-semibold">
            Ready to collect every memory?
          </h2>
          <p className="mx-auto mt-3 max-w-md text-amber-100">
            Create your event in 2 minutes. Share the QR code. Wake up to guest
            photos.
          </p>
          <Link href="/dashboard/new" className="mt-8 inline-block">
            <Button
              size="lg"
              className="bg-white text-amber-800 hover:bg-amber-50"
            >
              Start free trial
            </Button>
          </Link>
        </section>
      </main>

      <footer className="border-t border-stone-200 px-6 py-8 text-center text-sm text-stone-500">
        © {new Date().getFullYear()} Memora · Event Memory Platform
      </footer>
    </>
  );
}
