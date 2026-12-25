import nodemailer from "nodemailer";
import { envConfig } from "../config/env.config";

interface ISendEmailOptions {
  to: string;
  subject: string;
  html: string;
}

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: envConfig.emailUser,
    pass: envConfig.emailPass,
  },
});

export const sendEmail = async ({
  to,
  subject,
  html,
}: ISendEmailOptions): Promise<void> => {
  await transporter.sendMail({
    from: `"Social App" <${envConfig.emailUser}>`,
    to,
    subject,
    html,
  });
};
