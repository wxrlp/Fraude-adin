"use client";

import { useEffect } from "react";

// One confirm dialog for the whole site. The play screen already had one inline
// for leaving a challenge; the sandbox had none at all, so Clear and Randomise
// could wipe a system prompt someone had pasted with no undo and no warning.
//
// Escape cancels, the backdrop cancels, and Cancel is the outlined button while
// the destructive action is the filled one: the dangerous choice should not be
// the one your thumb lands on by default.
export default function ConfirmDialog({
  title,
  body,
  confirmLabel,
  cancelLabel = "Cancel",
  confirmBusy = false,
  onConfirm,
  onCancel,
}: {
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel?: string;
  /** Confirming starts something that takes a moment (a route change). Holds the
   * dialog up with a spinner rather than vanishing into an unexplained gap. */
  confirmBusy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useEffect(() => {
    if (confirmBusy) return; // the action is already under way; Escape cannot undo it
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel, confirmBusy]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
      <button
        type="button"
        aria-label={cancelLabel}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={confirmBusy ? undefined : onCancel}
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="relative flex w-full max-w-[420px] flex-col overflow-hidden rounded-2xl border border-chalk bg-paper-white p-6 text-center shadow-2xl"
      >
        <h2 id="confirm-title" className="display text-xl text-carbon-ink">
          {title}
        </h2>
        <p className="pt-2 text-body leading-[1.55] text-graphite">{body}</p>
        <div className="flex flex-col-reverse gap-3 pt-6 sm:flex-row">
          <button
            className="btn-primary flex-1"
            onClick={onCancel}
            disabled={confirmBusy}
            autoFocus
          >
            {cancelLabel}
          </button>
          <button className="btn-solid flex-1" onClick={onConfirm} disabled={confirmBusy}>
            {confirmBusy && (
              <span
                aria-hidden
                className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent"
              />
            )}
            {confirmLabel}
          </button>
        </div>
      </section>
    </div>
  );
}
