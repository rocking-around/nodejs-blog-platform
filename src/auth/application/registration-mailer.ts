import nodemailer from "nodemailer";
import { env } from "../../core/config/env.js";

export const registrationMailer = {
  async send(email: string, code: string): Promise<void> {
    if (!env.smtpUrl || !env.mailFrom || !env.confirmationUrl) {
      throw new Error("Registration email is not configured");
    }

    const smtp = new URL(env.smtpUrl);
    if (smtp.protocol !== "smtp:" && smtp.protocol !== "smtps:") {
      throw new Error("Invalid SMTP protocol");
    }

    const link = new URL(env.confirmationUrl);
    if (link.protocol !== "https:" && link.protocol !== "http:") {
      throw new Error("Invalid confirmation URL protocol");
    }
    link.searchParams.set("code", code);
    const href = link.href.replaceAll("&", "&amp;").replaceAll('"', "&quot;");

    const secure = smtp.protocol === "smtps:";
    const transporter = nodemailer.createTransport({
      host: smtp.hostname,
      port: Number(smtp.port || (secure ? 465 : 587)),
      secure,
      requireTLS: !secure && (Boolean(smtp.username) || process.env.NODE_ENV === "production"),
      ...(smtp.username && {
        auth: {
          user: decodeURIComponent(smtp.username),
          pass: decodeURIComponent(smtp.password),
        },
      }),
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    });

    await transporter.sendMail({
      from: env.mailFrom,
      to: email,
      subject: "Confirm your registration",
      html: `<p>To activate your account, <a href="${href}">confirm your registration</a>.</p>`,
    });
  },
};
