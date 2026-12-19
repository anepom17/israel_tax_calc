import React, { useState } from 'react';
import { CONTACT_EMAIL } from '../config';
import { track } from '../lib/analytics';
import { sendToWebhook, type WebhookType } from '../lib/webhook';

type Status = 'idle' | 'sending' | 'done' | 'error';
type FeedbackType = Exclude<WebhookType, 'notify'>;

const MAX_MESSAGE_LENGTH = 2000;

const typeOptions: { value: FeedbackType; label: string }[] = [
  { value: 'feedback', label: 'Отзыв' },
  { value: 'bug', label: 'Ошибка в расчёте' },
  { value: 'partnership', label: 'Предложение о сотрудничестве' },
];

export const FeedbackForm: React.FC = () => {
  const [email, setEmail] = useState('');
  const [type, setType] = useState<FeedbackType>('feedback');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState<Status>('idle');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (status === 'sending') return;
    setStatus('sending');
    try {
      await sendToWebhook({ type, email: email.trim(), message: message.trim(), website });
      setStatus('done');
      if (!website) track('feedback_submit', { type });
    } catch {
      setStatus('error');
    }
  };

  if (status === 'done') {
    return (
      <p className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">
        Спасибо, я отвечу.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="number-field block">
          <span className="form-label">Ваш email</span>
          <input
            type="email"
            required
            autoComplete="email"
            className="form-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="number-field block">
          <span className="form-label">Тип сообщения</span>
          <select
            className="form-input bg-white"
            value={type}
            onChange={(e) => setType(e.target.value as FeedbackType)}
          >
            {typeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="number-field block">
        <span className="form-label">Сообщение</span>
        <textarea
          required
          rows={4}
          maxLength={MAX_MESSAGE_LENGTH}
          className="form-input"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </label>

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
        {status === 'sending' ? 'Отправляю…' : 'Отправить'}
      </button>

      {status === 'error' && (
        <p className="text-xs text-red-700" role="alert">
          Не получилось отправить. Попробуйте ещё раз
          {CONTACT_EMAIL && (
            <>
              {' '}
              или напишите на{' '}
              <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>
                {CONTACT_EMAIL}
              </a>
            </>
          )}
          .
        </p>
      )}

      <p className="form-helper">Адрес нужен только чтобы ответить и никому не передаётся.</p>
    </form>
  );
};
