export const NOTIFICATION_SENDER = Symbol('NOTIFICATION_SENDER');

export interface Notification {
  userId: number | null;
  title: string;
  message: string;
  type: string;
  slugId: number;
  /** Audiences to push to, e.g. `invespy_user` in production. */
  deviceTypes: string[];
}

export interface INotificationSender {
  send(notification: Notification): Promise<void>;
}
