"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

const Say = createContext<(message: string) => void>(() => {});
/** Says what was just done. The case it was about has left the page by then. */
export const useDone = () => useContext(Say);

export function DoneMessages({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<{ text: string } | null>(null);
  const say = useCallback((text: string) => setMessage({ text }), []);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 6000);
    return () => clearTimeout(timer);
  }, [message]);

  return (
    <Say.Provider value={say}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-6 z-10 flex justify-center">
        {message && (
          <p className="rounded-lg bg-secondary px-4 py-3 text-sm font-semibold text-white shadow-lg">{message.text}</p>
        )}
      </div>
    </Say.Provider>
  );
}
