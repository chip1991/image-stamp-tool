import React from 'react';
import { useTranslation } from 'react-i18next';
import { users } from '@/mocks/userData';

const currentUser = users[0];
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Mail, Phone, MapPin, Calendar, Briefcase, Building } from 'lucide-react';

export const Profile: React.FC = () => {
  const { t } = useTranslation();
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header Card */}
      <div className="bg-card rounded-2xl p-8 shadow-sm border border-border flex flex-col md:flex-row items-start md:items-center gap-6">
        <img 
          src={currentUser.avatar} 
          alt={currentUser.name} 
          className="w-24 h-24 rounded-full object-cover border-4 border-background shadow-sm"
        />
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-foreground mb-2">{currentUser.name}</h1>
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Briefcase className="w-4 h-4" />
              <span>{currentUser.roles?.join(' / ') || currentUser.role}</span>
            </div>
            <div className="flex items-center gap-1">
              <Building className="w-4 h-4" />
              <span>{t('profile.header.department')}</span>
            </div>
            <div className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              <span>{t('profile.header.location')}</span>
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">{t('profile.header.changeAvatar')}</Button>
          <Button>{t('profile.header.editProfile')}</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Basic Info */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{t('profile.basicInfo.title')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">{t('profile.basicInfo.name')}</label>
                  <Input defaultValue={currentUser.name} disabled />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">{t('profile.basicInfo.nickname')}</label>
                  <Input defaultValue="Gustavo" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">{t('profile.basicInfo.phone')}</label>
                  <Input defaultValue="138 0000 0000" leftIcon={<Phone className="w-4 h-4" />} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">{t('profile.basicInfo.email')}</label>
                  <Input defaultValue="gustavo@example.com" leftIcon={<Mail className="w-4 h-4" />} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">{t('profile.basicInfo.joinDate')}</label>
                  <Input defaultValue="2023-05-12" disabled leftIcon={<Calendar className="w-4 h-4" />} />
                </div>
              </div>
              <div className="mt-6 flex justify-end">
                <Button>{t('profile.basicInfo.save')}</Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t('profile.bio.title')}</CardTitle>
            </CardHeader>
            <CardContent>
              <textarea 
                className="w-full min-h-[120px] p-3 rounded-md border border-input bg-transparent text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-y"
                defaultValue={t('profile.bio.placeholder')}
              />
            </CardContent>
          </Card>
        </div>

        {/* Side Info */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{t('profile.team.title')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex items-center gap-3">
                    <img 
                      src={`https://i.pravatar.cc/150?u=${i + 10}`} 
                      alt="Member" 
                      className="w-8 h-8 rounded-full border border-border"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-foreground truncate">Team Member {i}</div>
                      <div className="text-xs text-muted-foreground truncate">{t('profile.team.role')}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
