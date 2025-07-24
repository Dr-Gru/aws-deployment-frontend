import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, Quote, ChevronLeft, ChevronRight } from 'lucide-react';

export const TestimonialsSection = () => {
  const [currentIndex, setCurrentIndex] = React.useState(0);

  const testimonials = [
    {
      id: 1,
      name: 'Sarah Wanjiku',
      role: 'Regular Customer',
      avatar: '/placeholder.svg',
      rating: 5,
      content: "Urembo Hub has completely transformed my beauty routine. I found an amazing hair stylist through the platform and the booking process was so seamless. The live shopping sessions are a game-changer!",
      service: 'Hair Styling',
      vendor: 'Glam Studio Nairobi'
    },
    {
      id: 2,
      name: 'James Mwangi',
      role: 'Salon Owner',
      avatar: '/placeholder.svg',
      rating: 5,
      content: "As a business owner, Urembo Hub has helped me reach so many new customers. The platform is user-friendly and the support team is incredible. My bookings have increased by 300%!",
      service: 'Business Growth',
      vendor: 'Elite Barbershop'
    },
    {
      id: 3,
      name: 'Grace Akinyi',
      role: 'Beauty Enthusiast',
      avatar: '/placeholder.svg',
      rating: 5,
      content: "I love the variety of products available and the authenticity guarantee. The delivery is always on time and the customer service is excellent. Highly recommend!",
      service: 'Product Shopping',
      vendor: 'Beauty Supplies Kenya'
    },
    {
      id: 4,
      name: 'Michael Otieno',
      role: 'Product Retailer',
      avatar: '/placeholder.svg',
      rating: 5,
      content: "Urembo Hub has been instrumental in growing my beauty products business. The commission structure is fair and transparent. The platform brings quality customers.",
      service: 'Business Partnership',
      vendor: 'Natural Beauty Co.'
    }
  ];

  const nextTestimonial = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  React.useEffect(() => {
    const interval = setInterval(nextTestimonial, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl md:text-3xl font-bold">What Our Community Says</h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Join thousands of satisfied customers and business owners who trust Urembo Hub
        </p>
      </div>

      <div className="relative max-w-4xl mx-auto">
        <div className="overflow-hidden">
          <div 
            className="flex transition-transform duration-500 ease-in-out"
            style={{ transform: `translateX(-${currentIndex * 100}%)` }}
          >
            {testimonials.map((testimonial) => (
              <div key={testimonial.id} className="w-full flex-shrink-0 px-4">
                <Card className="relative overflow-hidden">
                  <CardContent className="p-8">
                    {/* Quote Icon */}
                    <div className="absolute top-6 right-6 text-primary/10">
                      <Quote className="h-12 w-12" />
                    </div>

                    {/* Rating */}
                    <div className="flex items-center space-x-1 mb-4">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />
                      ))}
                    </div>

                    {/* Content */}
                    <blockquote className="text-lg leading-relaxed mb-6 relative z-10">
                      "{testimonial.content}"
                    </blockquote>

                    {/* Author Info */}
                    <div className="flex items-center space-x-4">
                      <img
                        src={testimonial.avatar}
                        alt={testimonial.name}
                        className="w-12 h-12 rounded-full object-cover bg-muted"
                      />
                      <div className="flex-1">
                        <h4 className="font-semibold">{testimonial.name}</h4>
                        <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                      </div>
                      <div className="text-right">
                        <Badge variant="secondary" className="text-xs">
                          {testimonial.service}
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-1">
                          {testimonial.vendor}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        </div>

        {/* Navigation */}
        <button
          onClick={prevTestimonial}
          className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 bg-background border rounded-full p-2 shadow-lg hover:shadow-xl transition-shadow"
          aria-label="Previous testimonial"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <button
          onClick={nextTestimonial}
          className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 bg-background border rounded-full p-2 shadow-lg hover:shadow-xl transition-shadow"
          aria-label="Next testimonial"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        {/* Indicators */}
        <div className="flex justify-center space-x-2 mt-6">
          {testimonials.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-2 h-2 rounded-full transition-colors ${
                index === currentIndex ? 'bg-primary' : 'bg-muted'
              }`}
              aria-label={`Go to testimonial ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};