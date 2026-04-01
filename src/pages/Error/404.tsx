import React from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/Button';
import { FileQuestion } from 'lucide-react';
import { ROUTES } from '@/router/routes';

export const NotFound: React.FC = () => {
  const { t } = useTranslation();
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="text-center space-y-6 max-w-md">
        <div className="flex justify-center">
          <div className="bg-primary/10 p-4 rounded-full">
            <FileQuestion className="h-12 w-12 text-primary" />
          </div>
        </div>
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground">{t('error.404.title')}</h1>
          <p className="text-muted-foreground">
            {t('error.404.description')}
          </p>
        </div>
        <Button onClick={() => setLocation(ROUTES.IMAGE_STAMP_TOOL)} variant="primary">
          {t('error.404.back')}
        </Button>
      </div>
    </div>
  );
};
