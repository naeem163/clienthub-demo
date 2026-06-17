import { Card, CardContent } from '@/components/ui/card';

const testimonials = [
  {
    quote: 'This product changed how we work. Highly recommended.',
    name: 'Sarah Johnson',
    role: 'CEO at TechCorp',
  },
  {
    quote: 'Simple, effective, and a joy to use every day.',
    name: 'Mike Chen',
    role: 'Designer',
  },
];

export default function Testimonials() {
  return (
    <section aria-labelledby="testimonials-heading" className="w-full px-6 py-16">
      <div className="mx-auto max-w-4xl">
        <h2
          id="testimonials-heading"
          className="font-heading mb-10 text-center text-3xl font-bold tracking-tight text-foreground"
        >
          What People Say
        </h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {testimonials.map((t) => (
            <Card
              key={t.name}
              className="flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
            >
              <CardContent className="pt-6">
                <figure>
                  <blockquote>
                    <p className="text-lg italic leading-relaxed text-foreground">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </blockquote>
                  <figcaption className="mt-4">
                    <p className="text-sm font-semibold text-foreground">{t.name}</p>
                    <p className="text-sm text-muted-foreground">{t.role}</p>
                  </figcaption>
                </figure>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
