// mail.service.ts
import { Injectable } from '@nestjs/common';
import { Resend } from 'resend';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MailService {
  private resend: Resend;

  constructor(private config: ConfigService) {
    this.resend = new Resend(this.config.get<string>('RESEND_API_KEY'));
  }

  async sendForgotPasswordEmail(to: string, resetLink: string) {
    try {
      const emailResponse = await this.resend.emails.send({
        from: this.config.get<any>('MAIL_FROM'),
        to,
        subject: 'Reset Your Password',
        html: `
          <h2>Password Reset Request</h2>
          <p>Click the link below to reset your password:</p>
          <a href="${resetLink}" target="_blank">${resetLink}</a>
          <br/><br/>
          <p>If you did not request this, you can ignore this email.</p>
        `,
      });

      return emailResponse;
    } catch (error) {
      console.error('Email sending failed:', error);
      throw new Error('Failed to send reset password email');
    }
  }
}
