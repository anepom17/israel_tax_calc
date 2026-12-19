import { FEEDBACK_WEBHOOK_URL } from '../config';

export type WebhookType = 'feedback' | 'bug' | 'partnership' | 'notify';

type Payload = {
  type: WebhookType;
  email: string;
  message: string;
  /** Поле-ловушка: у людей всегда пустое, отбрасывается на стороне n8n. */
  website: string;
};

export async function sendToWebhook(payload: Payload): Promise<void> {
  const response = await fetch(FEEDBACK_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...payload,
      page: window.location.href,
      ts: new Date().toISOString(),
    }),
  });
  if (!response.ok) {
    throw new Error(`Webhook responded with ${response.status}`);
  }
}
