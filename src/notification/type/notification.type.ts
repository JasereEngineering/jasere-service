export type SendMailerType = {
  to: string;
  subject: string;
  text?: string;
  html?: string;
  from: string;
};
export type SendSMSType = {
  recipient_phone: string;
  message: string;
};
