import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  INotificationSender,
  Notification,
} from './abstraction/INotificationSender';

@Injectable()
export class NotificationSender implements INotificationSender {
  private readonly logger = new Logger(NotificationSender.name);

  constructor(private readonly config: ConfigService) {}

  async send(notification: Notification): Promise<void> {
    const backendLink = this.config.get<string>('BACKEND_LINK', '');

    const deliveries = await Promise.all(
      notification.deviceTypes.map((deviceType) =>
        fetch(`${backendLink}/sendnotification`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: notification.userId,
            title: notification.title,
            message: notification.message,
            type: notification.type,
            slug_id: notification.slugId,
            device_type: deviceType,
          }),
        }),
      ),
    );

    if (deliveries.every((delivery) => delivery.ok)) {
      this.logger.log('Event Notification Sent!');
    }
  }
}
