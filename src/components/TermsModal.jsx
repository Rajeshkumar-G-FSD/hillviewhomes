import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ScrollText, X } from 'lucide-react';
import WhatsAppIcon from './WhatsAppIcon.jsx';
import useLockBody from '../hooks/useLockBody.js';
import useKeyboard from '../hooks/useKeyboard.js';
import { terms } from '../data/siteConfig.js';

/**
 * House rules popup. With `onAccept` the guest must tick "I agree" before
 * "Agree & send on WhatsApp" works; without it, read-only.
 */
export default function TermsModal({ open, onClose, onAccept }) {
  const [agreed, setAgreed] = useState(false);
  useEffect(() => { if (open) setAgreed(false); }, [open]);
  useLockBody(open);
  useKeyboard(useMemo(() => ({ Escape: onClose }), [onClose]), open);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-end justify-center bg-forest-950/70 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog" aria-modal="true" aria-labelledby="terms-title"
            className="relative flex max-h-[92svh] w-full max-w-lg flex-col overflow-hidden rounded-t-[1.75rem] bg-ivory text-charcoal shadow-2xl sm:rounded-[1.75rem]"
            initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 bg-forest-800 px-5 py-4 text-white">
              <ScrollText className="h-5 w-5 shrink-0 text-[#d9c08a]" />
              <h2 id="terms-title" className="flex-1 text-base font-semibold">{onAccept ? terms.title : 'House rules'}</h2>
              <button type="button" onClick={onClose} aria-label="Close" className="-mr-1.5 rounded-full p-2 hover:bg-white/10"><X className="h-5 w-5" /></button>
            </div>

            <ol className="space-y-3 overflow-y-auto px-5 py-5">
              {terms.items.map((rule, i) => (
                <li key={rule} className="flex gap-3 text-[15px] leading-relaxed text-charcoal/80">
                  <span aria-hidden className="mt-0.5 flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-full bg-forest-800 text-xs font-semibold text-white">{i + 1}</span>
                  {rule}
                </li>
              ))}
            </ol>

            <div className="border-t border-forest-900/10 px-5 py-4">
              {onAccept ? (
                <>
                  <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-forest-900/15 bg-white px-4 py-3 text-sm font-medium text-forest-900">
                    <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="h-5 w-5 shrink-0 cursor-pointer accent-forest-800" />
                    I have read and agree to the house rules
                  </label>
                  <button type="button" disabled={!agreed} onClick={onAccept}
                    className="btn-whatsapp mt-3 w-full py-3 disabled:cursor-not-allowed disabled:opacity-50">
                    <WhatsAppIcon className="h-5 w-5" /> Agree & send on WhatsApp
                  </button>
                </>
              ) : (
                <button type="button" onClick={onClose} className="btn-primary w-full py-3">Close</button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
