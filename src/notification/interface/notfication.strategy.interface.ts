export interface NotificationStrategy {
  sendNotification(): Promise<void>;
}
