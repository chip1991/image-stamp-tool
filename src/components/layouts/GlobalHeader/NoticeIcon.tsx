
import { useTranslation } from 'react-i18next';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { Bell, CheckCircle, MessageSquare, Calendar, Send } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useNotifications } from '@/services/notificationService';

const NoticeList = ({ data, emptyText, onMarkAsRead }: { data: any[]; emptyText: string; onMarkAsRead: (id: string) => void }) => {
  if (data.length === 0) {
    return (
      <div className="flex h-[200px] flex-col items-center justify-center text-gray-500">
        <Bell className="mb-2 h-8 w-8 opacity-20" />
        <div>{emptyText}</div>
      </div>
    );
  }

  return (
    <div className="max-h-[300px] overflow-y-auto">
      {data.map((item) => (
        <div
          key={item.id}
          className={cn(
            'flex cursor-pointer border-b p-4 transition-colors last:border-b-0 hover:bg-gray-50',
            !item.read && 'bg-blue-50/40'
          )}
          onClick={() => onMarkAsRead(item.id)}
        >
          <div className="mr-4 mt-1">
             {item.type === 'notification' && <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-600"><MessageSquare className="h-4 w-4" /></div>}
             {item.type === 'message' && <div className="flex h-8 w-8 items-center justify-center rounded-full bg-yellow-100 text-yellow-600"><CheckCircle className="h-4 w-4" /></div>}
             {item.type === 'event' && <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100 text-green-600"><Calendar className="h-4 w-4" /></div>}
          </div>
          <div className="flex-1">
            <div className="line-clamp-1 text-sm font-medium text-gray-900">{item.title}</div>
            {item.description && (
              <div className="line-clamp-2 mt-1 text-xs text-gray-500">{item.description}</div>
            )}
            <div className="mt-1 text-xs text-gray-400">{item.datetime || item.extra}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

export const NoticeIcon = () => {
  const { t } = useTranslation();
  const { notifications, unreadCount, markAsRead, markAllAsRead, simulateNotification } = useNotifications('1'); // 这里应该使用真实的用户ID

  // 按类型分组通知
  const notificationGroup = notifications.filter(n => n.type === 'notification');
  const messageGroup = notifications.filter(n => n.type === 'message');
  const eventGroup = notifications.filter(n => n.type === 'event');

  return (
    <PopoverPrimitive.Root>
      <PopoverPrimitive.Trigger asChild>
        <button className="relative flex h-8 w-8 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 focus:outline-none">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute right-1 top-1 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] text-white">
              {unreadCount}
            </span>
          )}
        </button>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="end"
          sideOffset={5}
          className="z-50 w-[336px] rounded-lg border border-gray-200 bg-white shadow-lg animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
        >
          <TabsPrimitive.Root defaultValue="notification">
            <TabsPrimitive.List className="flex border-b border-gray-100">
              <TabsPrimitive.Trigger
                value="notification"
                className="flex-1 border-b-2 border-transparent py-3 text-sm font-medium text-gray-500 hover:text-gray-700 data-[state=active]:border-blue-600 data-[state=active]:text-blue-600"
              >
                {t('header.notice.tab.notification')} ({notificationGroup.length})
              </TabsPrimitive.Trigger>
              <TabsPrimitive.Trigger
                value="message"
                className="flex-1 border-b-2 border-transparent py-3 text-sm font-medium text-gray-500 hover:text-gray-700 data-[state=active]:border-blue-600 data-[state=active]:text-blue-600"
              >
                {t('header.notice.tab.message')} ({messageGroup.length})
              </TabsPrimitive.Trigger>
              <TabsPrimitive.Trigger
                value="event"
                className="flex-1 border-b-2 border-transparent py-3 text-sm font-medium text-gray-500 hover:text-gray-700 data-[state=active]:border-blue-600 data-[state=active]:text-blue-600"
              >
                {t('header.notice.tab.event')} ({eventGroup.length})
              </TabsPrimitive.Trigger>
            </TabsPrimitive.List>

            <TabsPrimitive.Content value="notification" className="focus:outline-none">
              <NoticeList data={notificationGroup} emptyText={t('header.notice.empty.notification')} onMarkAsRead={markAsRead} />
              <div className="flex border-t border-gray-100">
                <button className="flex-1 py-3 text-center text-sm text-gray-700 hover:bg-gray-50" onClick={markAllAsRead}>
                  {t('header.notice.clear')}
                </button>
                <div className="w-[1px] bg-gray-100" />
                <button className="flex-1 py-3 text-center text-sm text-gray-700 hover:bg-gray-50">
                  {t('header.notice.viewMore')}
                </button>
              </div>
            </TabsPrimitive.Content>
            
            <TabsPrimitive.Content value="message" className="focus:outline-none">
              <NoticeList data={messageGroup} emptyText={t('header.notice.empty.message')} onMarkAsRead={markAsRead} />
               <div className="flex border-t border-gray-100">
                <button className="flex-1 py-3 text-center text-sm text-gray-700 hover:bg-gray-50" onClick={markAllAsRead}>
                  {t('header.notice.clear')}
                </button>
                <div className="w-[1px] bg-gray-100" />
                <button className="flex-1 py-3 text-center text-sm text-gray-700 hover:bg-gray-50">
                  {t('header.notice.viewMore')}
                </button>
              </div>
            </TabsPrimitive.Content>

            <TabsPrimitive.Content value="event" className="focus:outline-none">
              <NoticeList data={eventGroup} emptyText={t('header.notice.empty.event')} onMarkAsRead={markAsRead} />
               <div className="flex border-t border-gray-100">
                <button className="flex-1 py-3 text-center text-sm text-gray-700 hover:bg-gray-50" onClick={markAllAsRead}>
                  {t('header.notice.clear')}
                </button>
                <div className="w-[1px] bg-gray-100" />
                <button className="flex-1 py-3 text-center text-sm text-gray-700 hover:bg-gray-50">
                  {t('header.notice.viewMore')}
                </button>
              </div>
            </TabsPrimitive.Content>
          </TabsPrimitive.Root>
          
          {/* 测试按钮 - 用于开发环境 */}
          {process.env.NODE_ENV === 'development' && (
            <div className="border-t border-gray-100 p-2">
              <button 
                className="w-full flex items-center justify-center gap-1 py-2 text-xs text-blue-600 hover:bg-blue-50 rounded"
                onClick={simulateNotification}
              >
                <Send className="h-3 w-3" />
                模拟通知
              </button>
            </div>
          )}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
};
