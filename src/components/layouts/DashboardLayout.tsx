import React from 'react';
import { CommandMenu } from '@/components/shared/CommandMenu';
import { OnboardingTour } from '@/components/shared/OnboardingTour';
import { Watermark } from '@/components/ui/Watermark';
import { useTheme } from '@/contexts/ThemeContext';
import { TabProvider } from '@/contexts/TabContext';
import { Sidebar } from './Sidebar';
import { TabBar } from './TabBar';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const { watermarkEnabled } = useTheme();

  const Wrapper = watermarkEnabled ? Watermark : React.Fragment;
  const wrapperProps = watermarkEnabled ? { content: "Trae Admin Demo" } : {};

  return (
    <Wrapper {...wrapperProps}>
    <TabProvider>
      <div className="flex min-h-screen bg-muted/40">
        {/* Sidebar */}
        <Sidebar />
        
        {/* Global Command Menu */}
        <CommandMenu />

        {/* Onboarding Tour */}
        <OnboardingTour />

        {/* Main Content Area */}
        <div className="flex flex-1 flex-col md:ml-64 h-screen overflow-hidden">

          {/* Tab Bar - Fixed position */}
          <div className="sticky top-0 z-10 flex-none">
            <TabBar />
          </div>

          {/* Page Content - Independent scrollable area */}
          <main className="flex-1 min-h-0 overflow-y-auto p-8">
              {children}
          </main>
        </div>
      </div>
    </TabProvider>
    </Wrapper>
  );
};
