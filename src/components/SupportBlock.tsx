import React, { useState } from 'react';
import { DONATE_MODE, DONATE_URL, FEEDBACK_WEBHOOK_URL } from '../config';
import { track } from '../lib/analytics';
import { sendToWebhook } from '../lib/webhook';

type Status = 'idle' | 'sending' | 'done' | 'error';

const NotifyForm: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState<Status>('idle');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (status === 'sending') return;
    setStatus('sending');
    try {
      await sendToWebhook({ type: 'notify', email: email.trim(), message: '', website });
      setStatus('done');
      if (!website) track('notify_submit');
    } catch {
      setStatus('error');
    }
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm">
      <p className="text-xs text-slate-600">Калькулятор бесплатный и останется бесплатным.</p>
      <button
        type="button"
        className="button-toggle mt-2"
        aria-expanded={open}
        onClick={() => {
          track('donate_click');
          setOpen(true);
        }}
      >
        Поддержать автора — скоро
      </button>

      {open && status !== 'done' && (
        <form onSubmit={handleSubmit} className="mt-3 space-y-2">
          <p className="text-xs text-slate-600">
            Поддержать пока нельзя. Оставьте адрес, и я напишу один раз, когда это станет возможно.
          </p>
          <input
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            aria-label="Email"
            className="form-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
          <button type="submit" className="button-toggle active" disabled={status === 'sending'}>
            {status === 'sending' ? 'Отправляю…' : 'Напишите мне, когда можно будет поддержать'}
          </button>
          {status === 'error' && (
            <p className="text-xs text-red-700">Не получилось отправить. Попробуйте ещё раз позже.</p>
          )}
        </form>
      )}

      {status === 'done' && <p className="mt-3 text-xs text-emerald-700">Спасибо, я напишу.</p>}
    </div>
  );
};

export const SupportBlock: React.FC = () => {
  if (DONATE_MODE === 'kofi') {
    if (!DONATE_URL) return null;
    return (
      <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm">
        <p className="text-xs text-slate-600">
          Калькулятор бесплатный. Если он помог, можно угостить автора кофе.
        </p>
        <a
          href={DONATE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="button-toggle mt-2"
          onClick={() => track('donate_click')}
        >
          Поддержать автора
        </a>
      </div>
    );
  }

  if (!FEEDBACK_WEBHOOK_URL) return null;
  return <NotifyForm />;
};
