import Link from 'next/link';
import { ArrowRight, BookOpen, Sparkles, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ThemeToggle } from '@/components/common/theme-toggle';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.18),_transparent_36%),radial-gradient(circle_at_80%_20%,_rgba(59,130,246,0.16),_transparent_30%),linear-gradient(180deg,_#020617,_#0b1120)] text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col gap-12 px-6 py-8 lg:px-12">
        <header className="flex flex-col gap-6 rounded-3xl border border-white/10 bg-slate-950/70 p-8 shadow-glow backdrop-blur-xl md:flex-row md:items-center md:justify-between">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-slate-800/80 px-4 py-2 text-sm text-sky-200 ring-1 ring-sky-400/15">
              <Sparkles className="h-4 w-4" />
              Retrieval AI with live PDF knowledge
            </div>
            <div className="space-y-4">
              <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                Modern AI assistant built for production RAG workflows.
              </h1>
              <p className="max-w-2xl text-slate-300 sm:text-lg">
                Connect to your FastAPI + Ollama + ChromaDB backend and chat with documents using a polished interface designed for SaaS teams.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/chat" className="inline-flex items-center gap-2">
                  Open Chat
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/chat" className="inline-flex items-center gap-2">
                  Upload PDF
                  <BookOpen className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
          <div className="flex items-center justify-between gap-4 rounded-3xl border border-slate-700/80 bg-slate-900/70 p-5 shadow-xl">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Live API connection</p>
              <p className="mt-2 text-2xl font-semibold text-white">127.0.0.1:8000</p>
            </div>
            <ThemeToggle />
          </div>
        </header>

        <section className="grid gap-6 xl:grid-cols-[1.3fr_0.9fr]">
          <Card className="overflow-hidden bg-slate-950/80 p-6 backdrop-blur-xl">
            <h2 className="text-xl font-semibold text-white">Why this frontend?</h2>
            <p className="mt-3 text-slate-300">
              This application is built for real usage: clean architecture, strong API abstraction, reusable components, and scalable state management.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                { icon: Zap, title: 'Fast API flow', description: 'Seamless chat and PDF upload integration with the backend.' },
                { icon: BookOpen, title: 'Document-centric', description: 'Upload PDFs and query knowledge from embedded chunks.' }
              ].map((item) => (
                <div key={item.title} className="rounded-3xl border border-white/10 bg-slate-900/70 p-5">
                  <item.icon className="mb-3 h-5 w-5 text-sky-400" />
                  <h3 className="text-lg font-semibold text-white">{item.title}</h3>
                  <p className="mt-2 text-slate-400">{item.description}</p>
                </div>
              ))}
            </div>
          </Card>
          <Card className="overflow-hidden bg-slate-950/80 p-6 backdrop-blur-xl">
            <h2 className="text-xl font-semibold text-white">Built for teams</h2>
            <div className="mt-6 space-y-4 text-slate-300">
              <p>Responsive layout, dark mode, animated transitions, and strong separation of concerns make this production-ready.</p>
              <p>The architecture supports future enhancements like multi-document sources, chat history persistence, and query analytics.</p>
            </div>
          </Card>
        </section>
      </div>
    </main>
  );
}
