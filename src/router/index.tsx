import React, { Suspense } from 'react';
import { Route, Switch, Redirect, useLocation, Router } from 'wouter';
import { useHashLocation } from 'wouter/use-hash-location';
import { ProtectedRoute } from '@/components/business/auth/ProtectedRoute';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { Spin } from '@/components/ui/Spin';
import { ROUTES } from './routes';
import { TabProvider } from '@/contexts/TabContext';

// Lazy Pages
const Login = React.lazy(() => import('@/pages/Login').then(m => ({ default: m.Login })));
const Register = React.lazy(() => import('@/pages/Register').then(m => ({ default: m.Register })));
const ForgotPassword = React.lazy(() => import('@/pages/ForgotPassword'));
const ResetPassword = React.lazy(() => import('@/pages/ResetPassword'));
const Settings = React.lazy(() => import('@/pages/Settings').then(m => ({ default: m.Settings })));
const Profile = React.lazy(() => import('@/pages/Profile').then(m => ({ default: m.Profile })));
const UserList = React.lazy(() => import('@/pages/User'));
const RoleList = React.lazy(() => import('@/pages/Role'));
const PlatformRoleList = React.lazy(() => import('@/pages/Platform/Role/List'));
const PlatformOrganization = React.lazy(() => import('@/pages/Platform/Organization'));
const PlatformUser = React.lazy(() => import('@/pages/Platform/User'));
const PlatformSecurity = React.lazy(() => import('@/pages/Platform/Security'));
const PlatformModelConfig = React.lazy(() => import('@/pages/Platform/ModelConfig/ModelConfigPage'));
const PlatformModelCallLogs = React.lazy(() => import('@/pages/Platform/ModelConfig/ModelCallLogPage'));
const PlatformAgentConfig = React.lazy(() => import('@/pages/Platform/ModelConfig/AgentConfigPage'));

const Forbidden = React.lazy(() => import('@/pages/Error/403').then(m => ({ default: m.Forbidden })));
const NotFound = React.lazy(() => import('@/pages/Error/404').then(m => ({ default: m.NotFound })));
const ServerError = React.lazy(() => import('@/pages/Error/500').then(m => ({ default: m.ServerError })));

// Image Stamp Tool Page
const ImageStampTool = React.lazy(() => import('@/pages/ImageStampTool/IndexPage'));

const PageLoading = () => (
  <div className="h-screen w-full flex items-center justify-center">
    <Spin size="lg" />
  </div>
);

export const AppRouter = () => {
  useLocation();

  return (
    <Router hook={useHashLocation}>
      <Switch>
        <Route path={ROUTES.LOGIN}>
          <Suspense fallback={<PageLoading />}>
            <Login />
          </Suspense>
        </Route>

        <Route path={ROUTES.REGISTER}>
          <Suspense fallback={<PageLoading />}>
            <Register />
          </Suspense>
        </Route>

        <Route path={ROUTES.FORGOT_PASSWORD}>
          <Suspense fallback={<PageLoading />}>
            <ForgotPassword />
          </Suspense>
        </Route>

        <Route path={ROUTES.RESET_PASSWORD}>
          <Suspense fallback={<PageLoading />}>
            <ResetPassword />
          </Suspense>
        </Route>
        <Route path={ROUTES.FORBIDDEN}>
          <Suspense fallback={<PageLoading />}>
            <Forbidden />
          </Suspense>
        </Route>

        <Route path={ROUTES.NOT_FOUND}>
          <Suspense fallback={<PageLoading />}>
            <NotFound />
          </Suspense>
        </Route>

        <Route path={ROUTES.SERVER_ERROR}>
          <Suspense fallback={<PageLoading />}>
            <ServerError />
          </Suspense>
        </Route>

        {/* Image Stamp Tool - Public Route */}
        <Route path={ROUTES.IMAGE_STAMP_TOOL}>
          <Suspense fallback={<PageLoading />}>
            <ImageStampTool />
          </Suspense>
        </Route>

        {/* Root Redirect */}
        <Route path="/">
          <Redirect to={ROUTES.IMAGE_STAMP_TOOL} />
        </Route>

        {/* Protected Routes - Catch all */}
        <Route>
          <ProtectedRoute>
            <TabProvider>
              <DashboardLayout>
                <Suspense fallback={<PageLoading />}>
                  <Switch>
                    <Route path={ROUTES.SETTINGS} component={Settings} />
                    <Route path={ROUTES.PROFILE} component={Profile} />
                    <Route path={ROUTES.USER} component={UserList} />
                    <Route path={ROUTES.ROLE} component={RoleList} />
                    <Route path={ROUTES.PLATFORM.ROLES} component={PlatformRoleList} />
                    <Route path={ROUTES.PLATFORM.ORGANIZATION} component={PlatformOrganization} />
                    <Route path={ROUTES.PLATFORM.USERS} component={PlatformUser} />
                    <Route path={ROUTES.PLATFORM.MODEL_CONFIG} component={PlatformModelConfig} />
                    <Route path={ROUTES.PLATFORM.MODEL_CALL_LOGS} component={PlatformModelCallLogs} />
                    <Route path={ROUTES.PLATFORM.AGENT_CONFIG} component={PlatformAgentConfig} />
                    <Route path={ROUTES.PLATFORM.SECURITY} component={PlatformSecurity} />

                    {/* Fallback */}
                    <Route component={() => <Redirect to={ROUTES.NOT_FOUND} />} />
                  </Switch>
                </Suspense>
              </DashboardLayout>
            </TabProvider>
          </ProtectedRoute>
        </Route>
      </Switch>
    </Router>
  );
};
