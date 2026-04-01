import React from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/Button';
import { ServerCrash } from 'lucide-react';
import { ROUTES } from '@/router/routes';

export const ServerError: React.FC = () => {
  const { t } = useTranslation();
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="text-center space-y-6 max-w-md">
        <div className="flex justify-center">
          <div className="bg-orange-500/10 p-4 rounded-full">
            <ServerCrash className="h-12 w-12 text-orange-500" />
          </div>
        </div>
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground">{t('error.500.title')}</h1>
          <p className="text-muted-foreground">
            {t('error.500.description')}
          </p>
        </div>
        <div className="flex justify-center gap-4">
            <Button onClick={() => window.location.reload()} variant="outline">
                {t('error.500.reload')}
            </Button>
            <Button onClick={() => setLocation(ROUTES.IMAGE_STAMP_TOOL)} variant="primary">
                {t('error.500.back')}
            </Button>
        </div>
      </div>
    </div>
  );
};
