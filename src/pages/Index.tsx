import { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Users, ShoppingBag, Calendar, Search, Video, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { RoleGuard } from "@/components/auth/ProtectedRoute";

export default function Index() {
  const { user, userProfile } = useAuth();

  const features = [
    {
      title: "Browse Services",
      description: "Discover beauty and wellness services from professionals",
      icon: <Users className="h-8 w-8 text-primary" />,
      href: "/browse",
      public: true
    },
    {
      title: "Shop Products",
      description: "Find beauty products from trusted retailers",
      icon: <ShoppingBag className="h-8 w-8 text-primary" />,
      href: "/shop",
      public: true
    },
    {
      title: "Live Shopping",
      description: "Join live shopping sessions with real-time product demos",
      icon: <Video className="h-8 w-8 text-primary" />,
      href: "/live-shopping",
      public: true
    },
    {
      title: "Advanced Search",
      description: "Use powerful filters to find exactly what you need",
      icon: <Search className="h-8 w-8 text-primary" />,
      href: "/search",
      public: true
    },
    {
      title: "Book Appointments",
      description: "Schedule appointments with service providers",
      icon: <Calendar className="h-8 w-8 text-primary" />,
      href: "/appointments",
      roles: ["client"]
    },
    {
      title: "Manage Services",
      description: "Create and manage your service offerings",
      icon: <TrendingUp className="h-8 w-8 text-primary" />,
      href: "/services",
      roles: ["vendor"]
    }
  ];

  const stats = [
    { label: "Service Providers", value: "500+" },
    { label: "Products", value: "10,000+" },
    { label: "Happy Clients", value: "25,000+" },
    { label: "Cities", value: "50+" }
  ];

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-xl bg-gradient-to-r from-primary via-primary/90 to-primary/80 text-white">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48Y2lyY2xlIGN4PSIzMCIgY3k9IjMwIiByPSIyIi8+PC9nPjwvZz48L3N2Zz4=')] opacity-20"></div>
        <div className="relative px-6 py-16 md:px-12 md:py-24">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Urembo Hub
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-white/90">
              Kenya's Premier Beauty & Wellness Marketplace
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {user ? (
                <Link to="/dashboard">
                  <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                    Go to Dashboard
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/auth">
                    <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                      Start Shopping
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                  <Link to="/browse">
                    <Button size="lg" variant="outline" className="w-full sm:w-auto border-white text-white hover:bg-white hover:text-primary">
                      Browse Services
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Shop by Category</h2>
          <p className="text-muted-foreground">Discover what you need</p>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { name: "Beauty Services", icon: <Users className="h-8 w-8" />, href: "/browse", color: "bg-pink-100 text-pink-600" },
            { name: "Products", icon: <ShoppingBag className="h-8 w-8" />, href: "/shop", color: "bg-blue-100 text-blue-600" },
            { name: "Live Shopping", icon: <Video className="h-8 w-8" />, href: "/live-shopping", color: "bg-red-100 text-red-600" },
            { name: "Appointments", icon: <Calendar className="h-8 w-8" />, href: "/appointments", color: "bg-green-100 text-green-600" }
          ].map((category, index) => (
            <Link key={index} to={category.href}>
              <Card className="hover:shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer">
                <CardContent className="p-6 text-center">
                  <div className={`inline-flex p-4 rounded-full mb-4 ${category.color}`}>
                    {category.icon}
                  </div>
                  <h3 className="font-semibold">{category.name}</h3>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Card key={index} className="text-center">
            <CardContent className="p-6">
              <div className="text-2xl md:text-3xl font-bold text-primary mb-2">
                {stat.value}
              </div>
              <div className="text-sm text-muted-foreground">
                {stat.label}
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      {/* Features Section */}
      <section className="space-y-8">
        <div className="text-center space-y-4">
          <h2 className="text-3xl font-bold">Platform Features</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Discover all the powerful features that make Urembo Hub the premier destination for beauty and wellness
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            // Show public features to everyone
            if (feature.public) {
              return (
                <Card key={index} className="hover:shadow-lg transition-shadow cursor-pointer group">
                  <Link to={feature.href}>
                    <CardHeader>
                      <div className="flex items-center space-x-3">
                        {feature.icon}
                        <CardTitle className="group-hover:text-primary transition-colors">
                          {feature.title}
                        </CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground">{feature.description}</p>
                      <div className="mt-4 flex items-center text-primary">
                        <span className="text-sm font-medium">Learn more</span>
                        <ArrowRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </CardContent>
                  </Link>
                </Card>
              );
            }

            // Show role-specific features only to appropriate users
            if (feature.roles) {
              return (
                <RoleGuard key={index} allowedRoles={feature.roles}>
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer group">
                    <Link to={feature.href}>
                      <CardHeader>
                        <div className="flex items-center space-x-3">
                          {feature.icon}
                          <CardTitle className="group-hover:text-primary transition-colors">
                            {feature.title}
                          </CardTitle>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-muted-foreground">{feature.description}</p>
                        <div className="mt-4 flex items-center text-primary">
                          <span className="text-sm font-medium">Learn more</span>
                          <ArrowRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                        </div>
                      </CardContent>
                    </Link>
                  </Card>
                </RoleGuard>
              );
            }

            return null;
          })}
        </div>
      </section>

      {/* Role-Specific Quick Actions */}
      {user && userProfile && (
        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-center">Quick Actions</h2>
          
          <RoleGuard allowedRoles="client">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link to="/appointments">
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <Calendar className="h-8 w-8 text-primary mx-auto mb-3" />
                    <h3 className="font-semibold">Book Appointment</h3>
                    <p className="text-sm text-muted-foreground">Schedule your next service</p>
                  </CardContent>
                </Card>
              </Link>
              <Link to="/browse">
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <Search className="h-8 w-8 text-primary mx-auto mb-3" />
                    <h3 className="font-semibold">Find Services</h3>
                    <p className="text-sm text-muted-foreground">Discover new providers</p>
                  </CardContent>
                </Card>
              </Link>
              <Link to="/live-shopping">
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <Video className="h-8 w-8 text-primary mx-auto mb-3" />
                    <h3 className="font-semibold">Live Shopping</h3>
                    <p className="text-sm text-muted-foreground">Join live sessions</p>
                  </CardContent>
                </Card>
              </Link>
            </div>
          </RoleGuard>

          <RoleGuard allowedRoles="vendor">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link to="/services">
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <TrendingUp className="h-8 w-8 text-primary mx-auto mb-3" />
                    <h3 className="font-semibold">Manage Services</h3>
                    <p className="text-sm text-muted-foreground">Update your offerings</p>
                  </CardContent>
                </Card>
              </Link>
              <Link to="/appointments">
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <Calendar className="h-8 w-8 text-primary mx-auto mb-3" />
                    <h3 className="font-semibold">View Appointments</h3>
                    <p className="text-sm text-muted-foreground">Check your schedule</p>
                  </CardContent>
                </Card>
              </Link>
              <Link to="/staff">
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <Users className="h-8 w-8 text-primary mx-auto mb-3" />
                    <h3 className="font-semibold">Manage Staff</h3>
                    <p className="text-sm text-muted-foreground">Team management</p>
                  </CardContent>
                </Card>
              </Link>
            </div>
          </RoleGuard>

          <RoleGuard allowedRoles="retailer">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link to="/products">
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <ShoppingBag className="h-8 w-8 text-primary mx-auto mb-3" />
                    <h3 className="font-semibold">Manage Products</h3>
                    <p className="text-sm text-muted-foreground">Update inventory</p>
                  </CardContent>
                </Card>
              </Link>
              <Link to="/orders">
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <TrendingUp className="h-8 w-8 text-primary mx-auto mb-3" />
                    <h3 className="font-semibold">View Orders</h3>
                    <p className="text-sm text-muted-foreground">Process sales</p>
                  </CardContent>
                </Card>
              </Link>
              <Link to="/live-shopping">
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <Video className="h-8 w-8 text-primary mx-auto mb-3" />
                    <h3 className="font-semibold">Live Sessions</h3>
                    <p className="text-sm text-muted-foreground">Create live events</p>
                  </CardContent>
                </Card>
              </Link>
            </div>
          </RoleGuard>
        </section>
      )}

      {/* Call to Action */}
      {!user && (
        <section className="text-center py-12 bg-muted/30 rounded-lg">
          <div className="space-y-4">
            <h2 className="text-3xl font-bold">Ready to Get Started?</h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              Join thousands of users who trust Urembo Hub for their beauty and wellness needs
            </p>
            <Link to="/auth">
              <Button size="lg">
                Create Account
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </section>
      )}
    </div>
  );
};
