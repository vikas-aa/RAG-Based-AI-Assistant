import ChatLayout from '@/components/chat/chat-layout';
import { Navbar } from '@/components/common/navbar';

export default function ChatPage() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.15),_transparent_35%),linear-gradient(180deg,_#060b17,_#090d1a)] text-slate-100">
      <Navbar />
      <main className="mx-auto flex min-h-screen max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8">
        <ChatLayout />
      </main>
    </div>
  );
}
