'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { FilePlus2, Sparkles } from 'lucide-react';
import { QUICK_PROMPTS } from '@/shared/config';
import { useChat } from '@/features/chat/hooks/use-chat';
import { useChatStore } from '@/features/chat/store/chat-store';
import { Button } from '@/shared/components/ui/button';
import { fadeUp, springTransition, staggerContainer } from '@/shared/lib/motion';

export function EmptyState() {
  const setUploadOpen = useChatStore((state) => state.setUploadOpen);
  const { sendMessage, isSending } = useChat();
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-2 py-8 sm:px-4 sm:py-10"
      variants={staggerContainer}
      initial={reduceMotion ? false : 'hidden'}
      animate="visible"
    >
      <motion.div
        variants={fadeUp}
        transition={reduceMotion ? { duration: 0 } : springTransition}
        className="premium-sheen mb-5 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-cyan-50 text-cyan-700 dark:bg-cyan-300/10 dark:text-cyan-200"
      >
        <Sparkles className="h-5 w-5" />
      </motion.div>
      <motion.h2
        variants={fadeUp}
        transition={reduceMotion ? { duration: 0 } : springTransition}
        className="text-balance text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-3xl"
      >
        Start a grounded conversation
      </motion.h2>
      <motion.div variants={fadeUp} transition={reduceMotion ? { duration: 0 } : springTransition} className="mt-5 flex flex-wrap gap-3">
        <Button variant="secondary" className="gap-2" onClick={() => setUploadOpen(true)}>
          <FilePlus2 className="h-4 w-4" />
          Upload PDF
        </Button>
      </motion.div>
      <motion.div variants={staggerContainer} className="mt-7 grid gap-2 sm:grid-cols-2">
        {QUICK_PROMPTS.map((prompt) => (
          <motion.button
            key={prompt}
            type="button"
            disabled={isSending}
            onClick={() => sendMessage(prompt)}
            variants={fadeUp}
            transition={reduceMotion ? { duration: 0 } : springTransition}
            whileHover={reduceMotion ? undefined : { y: -3 }}
            className="premium-card min-h-20 rounded-lg p-4 text-left text-sm leading-6 text-zinc-700 transition duration-200 hover:border-cyan-400/50 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-60 dark:text-zinc-300 dark:hover:text-white"
          >
            {prompt}
          </motion.button>
        ))}
      </motion.div>
    </motion.div>
  );
}
