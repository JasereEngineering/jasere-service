export interface NotificationStrategy {
  sendNotification<T>(payload: T): Promise<void>;
}
