export interface SecuritySettings {
  passwordPolicy: {
    minLength: number;
    requireUppercase: boolean;
    requireLowercase: boolean;
    requireNumbers: boolean;
    requireSymbols: boolean;
    expirationDays: number;
  };
  loginPolicy: {
    maxFailedAttempts: number;
    lockoutDurationMinutes: number;
  };
  sessionPolicy: {
    sessionTimeoutMinutes: number;
  };
  mfa: {
    enforceMFA: boolean;
    allowedMethods: string[];
  };
}

export const mockSecuritySettings: SecuritySettings = {
  passwordPolicy: {
    minLength: 12,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSymbols: true,
    expirationDays: 90,
  },
  loginPolicy: {
    maxFailedAttempts: 5,
    lockoutDurationMinutes: 30,
  },
  sessionPolicy: {
    sessionTimeoutMinutes: 60,
  },
  mfa: {
    enforceMFA: false,
    allowedMethods: ['authenticator', 'sms'],
  },
};
