import { Facebook, Twitter, Instagram, Youtube, Mail, Phone, MapPin, Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-background border-t border-border">
      {/* Main Footer Content */}
      <div className="w-full mx-auto px-4 sm:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          
          {/* Company Info & Logo */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3 mb-6">
              <img 
                src="/logo.png" 
                alt="Company Logo" 
                className="h-10 w-auto"
              />
            </div>
            <p className="text-muted-foreground mb-6 leading-relaxed text-sm">
              Your one-stop destination for premium products. We deliver quality and excellence right to your doorstep.
            </p>
            <div className="flex gap-3">
              {[Facebook, Twitter, Instagram, Youtube].map((Icon, index) => (
                <a 
                  key={index}
                  href="#" 
                  className="bg-accent hover:bg-primary hover:text-primary-foreground p-2 rounded-md transition-all duration-200 text-muted-foreground"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-6 text-foreground">Quick Links</h3>
            <ul className="space-y-3">
              {['Home', 'Shop', 'Deals', 'About Us', 'Contact Us'].map((link) => (
                <li key={link}>
                  <a 
                    href="#" 
                    className="text-muted-foreground hover:text-primary transition-colors duration-200 text-sm block py-1"
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="text-lg font-semibold mb-6 text-foreground">Customer Service</h3>
            <ul className="space-y-3">
              {['Help Center', 'Returns & Refunds', 'Shipping Info', 'Track Order', 'Size Guide'].map((link) => (
                <li key={link}>
                  <a 
                    href="#" 
                    className="text-muted-foreground hover:text-primary transition-colors duration-200 text-sm block py-1"
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-lg font-semibold mb-6 text-foreground">Contact Info</h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3 text-muted-foreground text-sm">
                <MapPin className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <span>123 Commerce Street, Business City, BC 12345</span>
              </div>
              <div className="flex items-center gap-3 text-muted-foreground text-sm">
                <Phone className="w-4 h-4 text-primary shrink-0" />
                <span>+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center gap-3 text-muted-foreground text-sm">
                <Mail className="w-4 h-4 text-primary shrink-0" />
                <span>support@homazing.com</span>
              </div>
            </div>

            {/* Newsletter Subscription */}
            <div className="mt-6">
              <h4 className="text-sm font-semibold mb-3 text-foreground">Stay Updated</h4>
              <div className="flex gap-2">
                <input 
                  type="email" 
                  placeholder="Enter your email"
                  className="flex-1 px-3 py-2 bg-background border border-input rounded-md text-foreground placeholder-muted-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-primary transition-colors"
                />
                <button className="bg-primary text-primary-foreground px-4 py-2 rounded-md font-medium hover:bg-primary/90 transition-colors duration-200 text-sm">
                  Subscribe
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Payment & Security Section */}
        <div className="border-t border-border mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            {/* Payment Methods */}
            <div className="flex-1">
              <h4 className="text-sm font-semibold mb-3 text-foreground">We Accept</h4>
              <div className="flex flex-wrap gap-2">
                {['Visa', 'MasterCard', 'PayPal', 'Apple Pay'].map((method) => (
                  <div 
                    key={method} 
                    className="bg-accent px-3 py-1 rounded-md text-xs text-muted-foreground border border-border"
                  >
                    {method}
                  </div>
                ))}
              </div>
            </div>
            
            {/* Security Badges */}
            <div className="flex gap-4">
              <div className="text-center">
                <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center mx-auto mb-1">
                  <span className="text-primary-foreground font-bold text-xs">✓</span>
                </div>
                <span className="text-xs text-muted-foreground">Secure</span>
              </div>
              <div className="text-center">
                <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center mx-auto mb-1">
                  <span className="text-primary-foreground font-bold text-xs">🔒</span>
                </div>
                <span className="text-xs text-muted-foreground">SSL</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="bg-accent border-t border-border">
        <div className="w-full mx-auto px-4 sm:px-8 py-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <span>© {new Date().getFullYear()} Homazing. All rights reserved.</span>
              <Heart className="w-3 h-3 text-destructive fill-current" />
            </div>
            <div className="flex gap-4 text-xs">
              <a href="#" className="hover:text-primary transition-colors duration-200">
                Privacy Policy
              </a>
              <a href="#" className="hover:text-primary transition-colors duration-200">
                Terms of Service
              </a>
              <a href="#" className="hover:text-primary transition-colors duration-200">
                Cookie Policy
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}