
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, Quote, ChevronLeft, ChevronRight, Play, Pause } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const ModernTestimonialsSection = () => {
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = React.useState(true);

  const testimonials = [
    {
      id: 1,
      name: 'Sarah Wanjiku',
      role: 'Beauty Enthusiast',
      location: 'Nairobi',
      avatar: '/placeholder.svg',
      rating: 5,
      content: "Urembo Hub has completely transformed my beauty routine. The live shopping sessions are incredible, and I found an amazing hair stylist who understands exactly what I need. The booking process is seamless!",
      service: 'Hair Styling & Products',
      vendor: 'Glam Studio Nairobi'
    },
    {
      id: 2,
      name: 'James Mwangi',
      role: 'Salon Owner',
      location: 'Kisumu',
      avatar: '/placeholder.svg',
      rating: 5,
      content: "As a business owner, Urembo Hub has helped me reach customers I never thought possible. The platform is intuitive, the support team is fantastic, and my bookings have increased by 300% in just 6 months!",
      service: 'Business Growth',
      vendor: 'Elite Barbershop Kisumu'
    },
    {
      id: 3,
      name: 'Grace Akinyi',
      role: 'Working Professional',
      location: 'Mombasa',
      avatar: '/placeholder.svg',
      rating: 5,
      content: "I love the convenience and variety. The authenticity guarantee gives me peace of mind, delivery is always on time, and the customer service team goes above and beyond. Highly recommend to everyone!",
      service: 'Product Shopping',
      vendor: 'Beauty Supplies Kenya'
    },
    {
      id: 4,
      name: 'Michael Otieno',
      role: 'Product Retailer',
      location: 'Eldoret',
      avatar: '/placeholder.svg',
      rating: 5,
      content: "Urembo Hub has been instrumental in growing my beauty products business. The commission structure is transparent and fair, and the platform consistently brings quality customers who value authentic products.",
      service: 'Business Partnership',
      vendor: 'Natural Beauty Co.'
    },
    {
      id: 5,
      name: 'Linda Kamau',
      role: 'Bride-to-be',
      location: 'Nakuru',
      avatar: '/placeholder.svg',
      rating: 5,
      content: "Planning my wedding beauty services through Urembo Hub was stress-free. I found verified makeup artists, coordinated hair styling, and even got my bridesmaids' services all in one place. Perfect experience!",
      service: 'Wedding Services',
      vendor: 'Bridal Beauty Nakuru'
    }
  ];

  const nextTestimonial = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  React.useEffect(() => {
    if (!isAutoPlaying) return;
    
    const interval = setInterval(nextTestimonial, 5000);
    return () => clearInterval(interval);
  }, [isAutoPlaying]);

  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4 px-4 py-2">
            Customer Stories
          </Badge>
          <h2 className="text-4xl font-bold mb-4">Loved by Thousands</h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Join our growing community of satisfied customers and successful beauty professionals across Kenya
          </p>
        </div>

        <div className="relative max-w-6xl mx-auto">
          {/* Main Testimonial Display */}
          <div className="overflow-hidden rounded-2xl">
            <div 
              className="flex transition-transform duration-700 ease-in-out"
              style={{ transform: `translateX(-${currentIndex * 100}%)` }}
            >
              {testimonials.map((testimonial) => (
                <div key={testimonial.id} className="w-full flex-shrink-0 px-4">
                  <Card className="relative overflow-hidden bg-gradient-to-br from-white to-primary/5 border-0 shadow-xl">
                    <CardContent className="p-12">
                      {/* Quote Icon */}
                      <div className="absolute top-8 right-8 text-primary/10">
                        <Quote className="h-16 w-16" />
                      </div>

                      <div className="grid md:grid-cols-3 gap-8 items-center">
                        {/* Author Info */}
                        <div className="text-center md:text-left">
                          <img
                            src={testimonial.avatar}
                            alt={testimonial.name}
                            className="w-20 h-20 rounded-full object-cover bg-muted mx-auto md:mx-0 mb-4"
                          />
                          <h4 className="font-bold text-lg mb-1">{testimonial.name}</h4>
                          <p className="text-muted-foreground text-sm mb-2">{testimonial.role}</p>
                          <p className="text-xs text-muted-foreground">{testimonial.location}</p>
                          
                          {/* Rating */}
                          <div className="flex items-center justify-center md:justify-start mt-3">
                            {[...Array(testimonial.rating)].map((_, i) => (
                              <Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />
                            ))}
                          </div>
                        </div>

                        {/* Testimonial Content */}
                        <div className="md:col-span-2">
                          <blockquote className="text-xl leading-relaxed mb-6 relative z-10 font-medium">
                            "{testimonial.content}"
                          </blockquote>

                          <div className="flex items-center justify-between">
                            <div>
                              <Badge variant="secondary" className="text-xs mb-1">
                                {testimonial.service}
                              </Badge>
                              <p className="text-xs text-muted-foreground">
                                via {testimonial.vendor}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-center mt-8 gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={prevTestimonial}
              className="rounded-full"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsAutoPlaying(!isAutoPlaying)}
              className="rounded-full"
            >
              {isAutoPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={nextTestimonial}
              className="rounded-full"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Indicators */}
          <div className="flex justify-center space-x-2 mt-6">
            {testimonials.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`transition-all duration-300 ${
                  index === currentIndex 
                    ? 'w-8 h-3 bg-primary rounded-full' 
                    : 'w-3 h-3 bg-muted-foreground/30 rounded-full hover:bg-muted-foreground/60'
                }`}
                aria-label={`Go to testimonial ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
