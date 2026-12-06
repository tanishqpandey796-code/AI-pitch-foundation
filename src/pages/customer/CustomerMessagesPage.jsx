import { ChatWorkspace } from '@/components/common';

export default function CustomerMessagesPage() {
  return (
    <ChatWorkspace portalRole="customer" basePath="/customer/messages" />
  );
}
