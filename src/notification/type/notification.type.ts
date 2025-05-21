export type SendMailerType = {
  type: 'email' | 'sms';
  sender: {
    name: string;
    email: string;
  };
  to: {
    email: string;
    name?: string | undefined;
  }[];
  subject: string;
  htmlContent: string;
  attachments?:
    | {
        filename: string;
        content: string;
        //type: 'application/pdf'; // Adjust MIME type based on your file type
        //disposition: 'attachment';
      }[]
    | undefined;
};
export type SendSMSType = {
  recipient_phone: string;
  message: string;
};
export type EmailPayload = {
  sender: {
    name: string;
    email: string;
  };
  to: {
    email: string;
    name?: string | undefined;
  }[];
  subject: string;
  htmlContent: string;
  attachments?:
    | {
        filename: string;
        content: string;
        //type: 'application/pdf'; // Adjust MIME type based on your file type
        //disposition: 'attachment';
      }[]
    | undefined;
};
