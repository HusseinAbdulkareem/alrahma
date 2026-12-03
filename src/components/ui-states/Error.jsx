import React from "react";
import { AlertCircle, RefreshCw, Home } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";

function Error({ message, onRetry, showHomeButton = false }) {
  const { t } = useTranslation();
  return (
    <div className="fixed inset-0 w-full h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-muted/20 p-4 overflow-hidden">
      <div className="max-w-md w-full">
        {/* Error Illustration */}
        <div className="relative mb-8">
          <div className="absolute inset-0 bg-destructive/10 blur-3xl rounded-full"></div>
          <svg
            className="w-full h-64 relative"
            viewBox="0 0 400 300"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Background Circle */}
            <circle
              cx="200"
              cy="150"
              r="120"
              fill="currentColor"
              className="text-destructive/5"
            />

            {/* Error Icon Container */}
            <circle
              cx="200"
              cy="150"
              r="80"
              fill="currentColor"
              className="text-destructive/10"
            />

            {/* Alert Triangle */}
            <path
              d="M200 90 L250 180 L150 180 Z"
              fill="currentColor"
              className="text-destructive/20"
            />

            {/* Exclamation Mark */}
            <rect
              x="195"
              y="115"
              width="10"
              height="40"
              rx="5"
              fill="currentColor"
              className="text-destructive"
            />
            <circle
              cx="200"
              cy="165"
              r="6"
              fill="currentColor"
              className="text-destructive"
            />

            {/* Floating Elements */}
            <circle
              cx="120"
              cy="80"
              r="8"
              fill="currentColor"
              className="text-destructive/30 animate-pulse"
            />
            <circle
              cx="280"
              cy="100"
              r="6"
              fill="currentColor"
              className="text-destructive/30 animate-pulse"
              style={{ animationDelay: "0.5s" }}
            />
            <circle
              cx="100"
              cy="220"
              r="10"
              fill="currentColor"
              className="text-destructive/30 animate-pulse"
              style={{ animationDelay: "1s" }}
            />
            <circle
              cx="300"
              cy="200"
              r="7"
              fill="currentColor"
              className="text-destructive/30 animate-pulse"
              style={{ animationDelay: "1.5s" }}
            />
          </svg>
        </div>

        {/* Error Content */}
        <div className="text-center space-y-4 backdrop-blur-sm bg-card/50 p-8 rounded-2xl border border-border/50 shadow-xl">
          {/* Icon */}
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center">
              <AlertCircle className="w-8 h-8 text-destructive" />
            </div>
          </div>

          {/* Title */}
          <h2 className="text-2xl font-bold text-foreground">
            {t("error.title")}
          </h2>

          {/* Message */}
          <p className="text-muted-foreground text-sm leading-relaxed">
            {message || t("error.message")}
          </p>

          {/* Error Details Box */}
          <div className="bg-destructive/5 border border-destructive/10 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
              <div className="text-start text-xs text-muted-foreground">
                <p className="font-medium text-foreground mb-1">
                  {t("error.causes")}
                </p>
                <ul className="space-y-1 list-disc list-inside">
                  <li>{t("error.network")}</li>
                  <li>{t("error.server")}</li>
                  <li>{t("error.session")}</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            {onRetry && (
              <Button
                onClick={onRetry}
                className="flex-1 gap-2"
                variant="default"
              >
                <RefreshCw className="w-4 h-4" />
                {t("actions.retry")}
              </Button>
            )}

            {showHomeButton && (
              <Button
                onClick={() => (window.location.href = "/")}
                className="flex-1 gap-2"
                variant="outline"
              >
                <Home className="w-4 h-4" />
                {t("actions.backHome")}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Error;
