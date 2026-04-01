import React from 'react';
import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/Card';
import { Checkbox } from '@/components/ui/Checkbox';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/Table';
import { PERMISSIONS, PermissionCode } from '@/config/permissions';

interface PermissionMatrixProps {
  roleName: string;
  selectedPermissions: PermissionCode[];
  onToggle: (permission: PermissionCode) => void;
  readOnly?: boolean;
}

const MODULES = {
  Dashboard: [PERMISSIONS.DASHBOARD_VIEW],
  User: [PERMISSIONS.USER_VIEW, PERMISSIONS.USER_CREATE, PERMISSIONS.USER_EDIT, PERMISSIONS.USER_DELETE],
  Role: [PERMISSIONS.ROLE_VIEW, PERMISSIONS.ROLE_CREATE, PERMISSIONS.ROLE_EDIT, PERMISSIONS.ROLE_DELETE],
  Settings: [PERMISSIONS.SETTINGS_VIEW, PERMISSIONS.SETTINGS_MANAGE],
};

export const PermissionMatrix: React.FC<PermissionMatrixProps> = ({
  roleName,
  selectedPermissions,
  onToggle,
  readOnly = false,
}) => {
  const { t } = useTranslation();

  return (
    <Card className="overflow-hidden border-none shadow-none">
      <div className="rounded-lg border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="w-[200px] border-r">{t('role.permission.module')}</TableHead>
              <TableHead>{t('role.permission.permissions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Object.entries(MODULES).map(([module, permissions]) => (
              <TableRow key={module}>
                <TableCell className="border-r font-medium">
                  {t(`role.permission.moduleName.${module.toLowerCase()}`, module)}
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-4">
                    {permissions.map((permission) => (
                      <div key={permission} className="flex items-center space-x-2">
                        <Checkbox
                          id={`${roleName}-${permission}`}
                          checked={selectedPermissions.includes(permission)}
                          onCheckedChange={() => !readOnly && onToggle(permission)}
                          disabled={readOnly}
                        />
                        <label
                          htmlFor={`${roleName}-${permission}`}
                          className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          {permission.split('.')[1]}
                        </label>
                      </div>
                    ))}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
};
