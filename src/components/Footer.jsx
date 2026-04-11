import React from "react";
import { Link } from "react-router-dom";
import {
  Brain,
  Heart,
  Shield,
  Users,
  BookOpen,
  TrendingUp,
} from "lucide-react";

const navigation = {
  product: [
    { name: "EMI Calculator", href: "/emi-calculator" },
    { name: "Eligibility Checker", href: "/eligibility-checker" },
    { name: "What-If Simulator", href: "/what-if-simulator" },
    { name: "Credit Tracker", href: "/credit-tracker" },
  ],
  company: [
    { name: "About Us", href: "#" },
    { name: "Our Mission", href: "#" },
    { name: "Privacy Policy", href: "#" },
    { name: "Terms of Service", href: "#" },
  ],
  resources: [
    { name: "Financial Education", href: "#" },
    { name: "Credit Guide", href: "#" },
    { name: "Loan Tips", href: "#" },
    { name: "Help Center", href: "#" },
  ],
};

const sdgFeatures = [
  {
    icon: TrendingUp,
    title: "SDG-8: Economic Growth",
    description:
      "Promoting decent work and economic growth through financial inclusion",
  },
  {
    icon: Users,
    title: "SDG-10: Reduced Inequalities",
    description:
      "Making credit accessible and transparent for underserved communities",
  },
];

export default function Footer() {
  return (
    <footer className="bg-stone-50 border-t border-stone-200">
      {/* SDG Section */}
      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-2xl font-heading font-bold text-stone-900 mb-4">
            Aligned with UN Sustainable Development Goals
          </h2>
          <p className="text-stone-600 max-w-2xl mx-auto">
            {import.meta.env.VITE_APP_NAME || "CredWise"} is committed to promoting financial inclusion and
            reducing inequalities through transparent, explainable credit
            guidance.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {sdgFeatures.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="flex items-start space-x-4 p-6 bg-white rounded-2xl border border-stone-200"
              >
                <div className="flex-shrink-0">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-heading font-semibold text-stone-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-stone-600">{feature.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Footer */}
      <div className="mx-auto max-w-7xl px-6 pb-8 lg:px-8">
        <div className="xl:grid xl:grid-cols-3 xl:gap-8">
          <div className="space-y-8">
            <Link to="/" className="flex items-center space-x-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Brain className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-heading font-bold text-stone-900">
                {import.meta.env.VITE_APP_NAME || "CredWise"}
              </span>
            </Link>
            <p className="text-sm leading-6 text-stone-600">
              Empowering financial decisions through explainable AI and
              transparent credit guidance. Making credit accessible for
              everyone, especially first-time and underserved borrowers.
            </p>
            <div className="flex items-center space-x-2 text-sm text-stone-600">
              <Shield className="h-4 w-4" />
              <span>Simulated data for educational purposes</span>
            </div>
          </div>

          <div className="mt-16 grid grid-cols-2 gap-8 xl:col-span-2 xl:mt-0">
            <div className="md:grid md:grid-cols-2 md:gap-8">
              <div>
                <h3 className="text-sm font-semibold leading-6 text-stone-900">
                  Product
                </h3>
                <ul role="list" className="mt-6 space-y-4">
                  {navigation.product.map((item) => (
                    <li key={item.name}>
                      <Link
                        to={item.href}
                        className="text-sm leading-6 text-stone-600 hover:text-stone-900"
                      >
                        {item.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-10 md:mt-0">
                <h3 className="text-sm font-semibold leading-6 text-stone-900">
                  Company
                </h3>
                <ul role="list" className="mt-6 space-y-4">
                  {navigation.company.map((item) => (
                    <li key={item.name}>
                      <a
                        href={item.href}
                        className="text-sm leading-6 text-stone-600 hover:text-stone-900"
                      >
                        {item.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="md:grid md:grid-cols-1 md:gap-8">
              <div>
                <h3 className="text-sm font-semibold leading-6 text-stone-900">
                  Resources
                </h3>
                <ul role="list" className="mt-6 space-y-4">
                  {navigation.resources.map((item) => (
                    <li key={item.name}>
                      <a
                        href={item.href}
                        className="text-sm leading-6 text-stone-600 hover:text-stone-900"
                      >
                        {item.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16 border-t border-stone-200 pt-8 sm:mt-20 lg:mt-24">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-5 text-stone-500">
              &copy; {new Date().getFullYear()} {import.meta.env.VITE_APP_NAME || "CredWise"}. 
              Built for educational and demonstration purposes. 
              {import.meta.env.VITE_APP_VERSION && <span className="ml-2 font-mono text-[10px] opacity-50">v{import.meta.env.VITE_APP_VERSION}</span>}
            </p>
            <div className="mt-4 sm:mt-0 flex items-center space-x-2 text-xs text-stone-500">
              <Heart className="h-3 w-3 text-red-500" />
              <span>Made with care for financial inclusion</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
