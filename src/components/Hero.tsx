import { Button } from '@/components/ui/button';

export default function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="w-full px-6 py-16 text-center sm:py-24">
      <h1
        id="hero-heading"
        className="font-heading mx-auto max-w-2xl text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl"
      >
        Build Something Amazing
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground">
        A simple description of what this product does and why it matters.
      </p>
      <div className="mt-8">
        <Button size="lg">Get Started</Button>
      </div>
    </section>
  );
}
