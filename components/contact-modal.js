'use client';

import { useEffect, useRef, useCallback } from 'react';
import ContactForm from '@/components/contactform';

// Contact form in a native <dialog> (focus trap, Escape, top-layer for free).
// Opens whenever the URL hash is #contact, so every existing CTA that links
// to #contact triggers it without change; the hash is cleared on close so the
// same link can re-open it.
export default function ContactModal() {
  const dialogRef = useRef(null);

  const open = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
      document.body.style.overflow = 'hidden';
    }
  }, []);

  const close = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog && dialog.open) dialog.close();
  }, []);

  useEffect(() => {
    const syncFromHash = () => {
      if (window.location.hash === '#contact') open();
    };
    syncFromHash(); // handle deep-link / already-present hash on mount
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, [open]);

  // Fires on Escape, backdrop close(), or the close button — clean up here.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => {
      document.body.style.overflow = '';
      if (window.location.hash === '#contact') {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    };
    dialog.addEventListener('close', onClose);
    return () => dialog.removeEventListener('close', onClose);
  }, []);

  // The inner card fills the dialog, so a click landing on the dialog element
  // itself can only be the backdrop.
  const onDialogClick = (e) => {
    if (e.target === dialogRef.current) close();
  };

  return (
    <dialog
      ref={dialogRef}
      onClick={onDialogClick}
      aria-labelledby="contact-modal-title"
      className="w-[92vw] max-w-lg rounded-2xl border-0 bg-transparent p-0 backdrop:bg-gray-950/70"
    >
      <div className="max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-8 shadow-2xl">
        <div className="mb-6 flex items-start justify-between gap-4">
          <h2 id="contact-modal-title" className="text-2xl font-bold text-gray-900">
            Napisz do nas
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label="Zamknij formularz"
            className="-mr-2 -mt-2 rounded-full p-2 text-gray-400 hover:text-gray-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-600"
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <ContactForm />
      </div>
    </dialog>
  );
}
