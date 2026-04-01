import React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { MoreHorizontal, Plus } from 'lucide-react';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

const mockUsers: User[] = [
  { id: '1', name: 'Alice Freeman', email: 'alice@example.com', role: 'Admin', avatar: '' },
  { id: '2', name: 'Bob Smith', email: 'bob@example.com', role: 'Editor', avatar: '' },
  { id: '3', name: 'Charlie Rose', email: 'charlie@example.com', role: 'Viewer', avatar: '' },
  { id: '4', name: 'David Green', email: 'david@example.com', role: 'Viewer', avatar: '' },
];

export const UserListCard: React.FC = () => {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle>Team Members</CardTitle>
        <Button variant="outline" size="sm" icon={<Plus className="h-4 w-4" />}>
          Invite
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {mockUsers.map((user) => (
            <div key={user.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg transition-colors">
              <div className="flex items-center gap-3">
                <Avatar src={user.avatar} fallback={user.name.charAt(0)} />
                <div>
                  <p className="text-sm font-medium text-gray-900">{user.name}</p>
                  <p className="text-xs text-gray-500">{user.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">{user.role}</span>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter className="pt-0 justify-center">
        <Button variant="link" size="sm">View all members</Button>
      </CardFooter>
    </Card>
  );
};
