import { ChatWorkspace } from '@/components/common';

export default function WorkerMessagesPage() {
  return <ChatWorkspace portalRole="worker" basePath="/worker/messages" />;
}
