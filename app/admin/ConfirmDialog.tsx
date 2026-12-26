"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { DANGER, QUIET } from "./styles";

/** Asks before something that reaches a person. Escape and Cancel both close it. */
export function ConfirmDialog({
  title,
  action,
  children,
  onConfirm,
  onClose,
}: {
  title: string;
  action: string;
  children?: ReactNode;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-labelledby="confirm-title"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-6 text-foreground shadow-2xl backdrop:bg-ink/60"
    >
      <h2 id="confirm-title" className="text-xl font-bold tracking-tight text-balance">
        {title}
      </h2>
      {children}
      <div className="mt-6 flex flex-col-reverse gap-2">
        <button type="button" onClick={() => dialog.current?.close()} className={`${QUIET} w-full`}>
          Cancel
        </button>
        <button
          type="button"
          onClick={() => {
            onConfirm();
            dialog.current?.close();
          }}
          className={`${DANGER} w-full py-2.5`}
        >
          {action}
        </button>
      </div>
    </dialog>
  );
}
