import React from "react";
import { PropagateLoader } from "react-spinners";
import { useTranslation } from "react-i18next";

const LoadingScreen = () => {
  const { t } = useTranslation();
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm z-50">
      <div className="text-center">
        <PropagateLoader
          color="hsl(var(--primary))"
          loading={true}
          size={25}
          speedMultiplier={1.5}
        />
        <p className="text-foreground mt-8 text-xl font-medium">
          {t("loading")}
        </p>
      </div>
    </div>
  );
};

export default LoadingScreen;
