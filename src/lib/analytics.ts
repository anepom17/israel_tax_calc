type EventName =
  | 'calculate'
  | 'breakdown_open'
  | 'donate_click'
  | 'feedback_submit'
  | 'notify_submit';

/** Безопасно, если скрипт Umami не загружен или заблокирован. */
export function track(event: EventName, data?: Record<string, string>): void {
  try {
    window.umami?.track(event, data);
  } catch {
    // аналитика не должна ломать страницу
  }
}
