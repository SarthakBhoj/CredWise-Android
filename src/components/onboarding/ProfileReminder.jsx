import React from "react";
import { AlertCircle, User, X, ArrowRight } from "lucide-react";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";

const ProfileReminder = ({ onComplete, onDismiss, variant = "banner" }) => {
  if (variant === "banner") {
    return (
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-lg p-4 mb-6">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3">
            <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <User className="w-5 h-5 text-amber-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-amber-900">
                Complete Your Profile
              </h3>
              <p className="text-sm text-amber-700 mt-1">
                Set up your financial profile to get personalized insights, loan
                recommendations, and credit score tracking.
              </p>
              <div className="flex items-center space-x-3 mt-3">
                <Button
                  onClick={onComplete}
                  size="sm"
                  className="bg-amber-600 hover:bg-amber-700 text-white"
                >
                  Complete Profile
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
                <Button
                  onClick={onDismiss}
                  variant="ghost"
                  size="sm"
                  className="text-amber-600 hover:text-amber-700"
                >
                  Maybe Later
                </Button>
              </div>
            </div>
          </div>
          <Button
            onClick={onDismiss}
            variant="ghost"
            size="sm"
            className="text-amber-500 hover:text-amber-700 p-1"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>
    );
  }

  if (variant === "card") {
    return (
      <Card className="border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50">
        <CardContent className="p-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <User className="w-8 h-8 text-amber-600" />
            </div>
            <h3 className="text-lg font-semibold text-amber-900 mb-2">
              Complete Your Profile
            </h3>
            <p className="text-amber-700 mb-6">
              Unlock personalized financial insights by completing your profile
              setup.
            </p>
            <div className="space-y-3">
              <Button
                onClick={onComplete}
                className="w-full bg-amber-600 hover:bg-amber-700"
              >
                Complete Profile Setup
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
              <Button
                onClick={onDismiss}
                variant="outline"
                className="w-full border-amber-300 text-amber-700 hover:bg-amber-50"
              >
                Skip for Now
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Floating notification variant
  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm">
      <Card className="shadow-lg border-amber-200 bg-white">
        <CardContent className="p-4">
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <AlertCircle className="w-4 h-4 text-amber-600" />
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-stone-900">Profile Incomplete</h4>
              <p className="text-sm text-stone-600 mt-1">
                Complete your profile to unlock all features.
              </p>
              <div className="flex items-center space-x-2 mt-3">
                <Button
                  onClick={onComplete}
                  size="sm"
                  className="bg-amber-600 hover:bg-amber-700 text-xs"
                >
                  Complete
                </Button>
                <Button
                  onClick={onDismiss}
                  variant="ghost"
                  size="sm"
                  className="text-stone-500 hover:text-stone-700 text-xs"
                >
                  Dismiss
                </Button>
              </div>
            </div>
            <Button
              onClick={onDismiss}
              variant="ghost"
              size="sm"
              className="text-stone-400 hover:text-stone-600 p-1"
            >
              <X className="w-3 h-3" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProfileReminder;
