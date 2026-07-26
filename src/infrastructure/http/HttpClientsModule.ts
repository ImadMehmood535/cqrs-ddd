import { Module } from '@nestjs/common';
import { NotificationSender } from './NotificationSender';
import { ProjectDetailsClient } from './ProjectDetailsClient';
import { UserDirectory } from './UserDirectory';
import { NOTIFICATION_SENDER } from './abstraction/INotificationSender';
import { PROJECT_DETAILS_CLIENT } from './abstraction/IProjectDetailsClient';
import { USER_DIRECTORY } from './abstraction/IUserDirectory';

/** Calls out to the sibling services this one depends on. */
@Module({
  providers: [
    { provide: USER_DIRECTORY, useClass: UserDirectory },
    { provide: NOTIFICATION_SENDER, useClass: NotificationSender },
    { provide: PROJECT_DETAILS_CLIENT, useClass: ProjectDetailsClient },
  ],
  exports: [USER_DIRECTORY, NOTIFICATION_SENDER, PROJECT_DETAILS_CLIENT],
})
export class HttpClientsModule {}
