import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const features = [
  {
    icon: '⚡',
    label: 'Performance icon',
    title: 'Fast Performance',
    description: 'Lightning quick load times',
  },
  {
    icon: '✦',
    label: 'Ease of use icon',
    title: 'Easy to Use',
    description: 'Intuitive interface for everyone',
  },
  {
    icon: '🔒',
    label: 'Security icon',
    title: 'Secure',
    description: 'Your data is always protected',
  },
];

export default function Features() {
  return (
    <section aria-labelledby="features-heading" className="w-full px-6 py-16">
      <div className="mx-auto max-w-4xl">
        <h2
          id="features-heading"
          className="font-heading mb-10 text-center text-3xl font-bold tracking-tight text-foreground"
        >
          Features
        </h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {features.map((feature) => (
            <Card
              key={feature.title}
              className="text-center transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
            >
              <CardHeader className="pb-2">
                <div aria-hidden="true" className="mb-3 text-3xl">
                  {feature.icon}
                </div>
                <CardTitle className="text-lg">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
