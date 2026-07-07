import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function CTA() {
  return (
    <section aria-labelledby="cta-heading" className="w-full bg-foreground px-6 py-20">
      <div className="mx-auto max-w-2xl text-center">
        <h2
          id="cta-heading"
          className="font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl"
        >
          Ready to Get Started?
        </h2>
        <p className="mt-4 text-lg leading-relaxed text-white/80">
          Join thousands of teams already using our platform to work smarter.
        </p>
        <div className="mt-8">
          <Button
            size="lg"
            nativeButton={false}
            className="bg-primary text-white hover:bg-primary/90"
            render={<Link href="/auth/signup" />}
          >
            Get Started Free
          </Button>
        </div>
      </div>
    </section>
  );
}
