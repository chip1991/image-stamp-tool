import { toast } from 'sonner';

type NotificationArgs = string | { message: string, description?: string };

const handleArgs = (args: NotificationArgs) => {
  if (typeof args === 'string') {
    return { message: args, description: undefined };
  }
  return args;
};

export const notification = {
  success: (args: NotificationArgs) => {
    const { message, description } = handleArgs(args);
    toast.success(message, { description });
  },
  error: (args: NotificationArgs) => {
    const { message, description } = handleArgs(args);
    toast.error(message, { description });
  },
  info: (args: NotificationArgs) => {
    const { message, description } = handleArgs(args);
    toast.info(message, { description });
  },
  warning: (args: NotificationArgs) => {
    const { message, description } = handleArgs(args);
    toast.warning(message, { description });
  },
};
