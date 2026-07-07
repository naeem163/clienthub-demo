import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="w-full px-6 py-16 text-center sm:py-24">
      <h1
        id="hero-heading"
        className="font-heading mx-auto max-w-3xl text-4xl leading-tight font-bold tracking-tight text-foreground sm:text-5xl"
      >
        AI agents that book jobs, chase leads & stop no-shows — automatically
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground">
        The done-for-you automation platform for dental clinics, trades, and local businesses.
        Missed calls captured, appointments confirmed, reviews requested — 24/7, no staff needed.
      </p>
      <div className="mt-8 flex items-center justify-center gap-3">
        <Button size="lg" nativeButton={false} render={<Link href="/auth/signup" />}>
          Get Started Free
        </Button>
        <Button
          size="lg"
          variant="outline"
          nativeButton={false}
          render={<Link href="/auth/login" />}
        >
          Log in
        </Button>
      </div>
    </section>
  );
}
