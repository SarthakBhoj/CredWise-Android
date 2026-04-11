import React from "react";
import {
  User,
  TrendingUp,
  Shield,
  Target,
  ArrowRight,
  Sparkles,
  BarChart3,
  CreditCard,
} from "lucide-react";
import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";

const EmptyDashboard = ({ onStartOnboarding, userName }) => {
  const features = [
    {
      icon: CreditCard,
      title: "Credit Score Tracking",
      description: "Monitor your credit score trends and get improvement tips",
    },
    {
      icon: BarChart3,
      title: "Financial Health Analysis",
      description:
        "Get insights into your financial wellness across key metrics",
    },
    {
      icon: Target,
      title: "Personalized Goals",
      description:
        "Set and track financial goals with AI-powered recommendations",
    },
    {
      icon: Shield,
      title: "Loan Eligibility",
      description: "Check your eligibility for various loan products instantly",
    },
  ];

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="mx-auto max-w-4xl px-6 lg:px-8">
        {/* Welcome Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <div className="w-20 h-20 bg-gradient-to-br from-teal-500 to-blue-600 rounded-3xl flex items-center justify-center shadow-lg">
              <Sparkles className="w-10 h-10 text-white" />
            </div>
          </div>

          <h1 className="text-4xl font-heading font-bold text-stone-900 mb-4">
            Welcome to CredWise, {userName}! 👋
          </h1>

          <p className="text-xl text-stone-600 mb-8 max-w-2xl mx-auto">
            Your AI-powered financial companion is ready to help you make
            smarter credit decisions. Let's start by setting up your financial
            profile.
          </p>

          <Button
            onClick={onStartOnboarding}
            size="lg"
            className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-4 text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
          >
            <User className="w-5 h-5 mr-2" />
            Set Up Your Profile
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </div>

        {/* Features Preview */}
        <div className="mb-12">
          <h2 className="text-2xl font-heading font-semibold text-stone-900 text-center mb-8">
            What you'll get after setup
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card
                  key={index}
                  className="border-stone-200 hover:shadow-md transition-shadow duration-300"
                >
                  <CardHeader className="pb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center">
                        <Icon className="w-5 h-5 text-teal-600" />
                      </div>
                      <CardTitle className="text-lg">{feature.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-stone-600">
                      {feature.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Stats Preview with Zero Values */}
        <div className="mb-12">
          <h3 className="text-xl font-semibold text-stone-900 mb-6 text-center">
            Your Dashboard Preview
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                title: "Credit Score",
                value: "---",
                icon: CreditCard,
                color: "text-stone-400",
              },
              {
                title: "Monthly Income",
                value: "₹0",
                icon: TrendingUp,
                color: "text-stone-400",
              },
              {
                title: "Available EMI",
                value: "₹0",
                icon: Target,
                color: "text-stone-400",
              },
              {
                title: "Financial Health",
                value: "0%",
                icon: Shield,
                color: "text-stone-400",
              },
            ].map((stat, index) => {
              const Icon = stat.icon;
              return (
                <Card key={index} className="border-stone-200 bg-stone-50">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-stone-500">
                          {stat.title}
                        </p>
                        <p className={`text-2xl font-bold ${stat.color}`}>
                          {stat.value}
                        </p>
                      </div>
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-stone-100">
                        <Icon className="h-6 w-6 text-stone-400" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="text-center mt-6">
            <p className="text-stone-500 text-sm">
              Complete your profile to see your personalized financial insights
            </p>
          </div>
        </div>

        {/* Call to Action */}
        <Card className="bg-gradient-to-r from-teal-50 to-blue-50 border-teal-200">
          <CardContent className="p-8 text-center">
            <h3 className="text-2xl font-semibold text-stone-900 mb-4">
              Ready to get started?
            </h3>
            <p className="text-stone-600 mb-6 max-w-md mx-auto">
              It only takes 2-3 minutes to set up your profile and unlock all
              features.
            </p>
            <Button
              onClick={onStartOnboarding}
              size="lg"
              className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 rounded-xl"
            >
              <Sparkles className="w-5 h-5 mr-2" />
              Start Setup Now
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EmptyDashboard;
