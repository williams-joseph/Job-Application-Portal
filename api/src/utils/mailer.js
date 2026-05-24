import nodemailer from "nodemailer";
import pool from "../db.js";

async function getSMTPConfig() {
  // Try environment variables first
  if (process.env.SMTP_HOST) {
    return {
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
      from: process.env.EMAIL_FROM,
      secure: process.env.SMTP_PORT == 465
    };
  }

  // Fallback to database settings
  try {
    const { rows } = await pool.query(
      `SELECT value FROM system_settings WHERE key = 'smtp_config'`
    );
    if (rows.length > 0) {
      return JSON.parse(rows[0].value);
    }
  } catch (err) {
    console.error("Error fetching SMTP config:", err.message);
  }
  return null;
}

export async function sendAdminNotification(applicantData) {
  const config = await getSMTPConfig();
  const adminAddress = process.env.NOTIFY_EMAILS;
  if (!config || !adminAddress) return;

  const transporter = nodemailer.createTransport({
    host: config.host, port: config.port, secure: config.secure,
    auth: { user: config.user, pass: config.pass },
  });

  const { firstName, familyName, positions } = applicantData;
  const posTitles = positions.map(p => p.title).join(", ");

  await transporter.sendMail({
    from: config.from,
    to: adminAddress,
    subject: `New Application Received`,
    text: `A new job application has been submitted.\n\n` +
          `Applicant: ${firstName} ${familyName}\n` +
          `Position(s): ${posTitles}\n\n` +
          `Login to the admin panel to review: ${process.env.ADMIN_WEB_URL || 'View Dashboard'}`
  });
}

export async function sendConfirmationEmail(applicantData) {
  const config = await getSMTPConfig();
  if (!config || !config.host || !config.user) {
    console.warn("SMTP config not fully set. Skipping email notification.");
    return;
  }

  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure, // true for 465, false for other ports
    auth: {
      user: config.user,
      pass: config.pass,
    },
  });

  const { firstName, familyName, email, positions } = applicantData;
  const posTitles = positions.map(p => p.title).join(", ");

  const mailOptions = {
    from: config.from,
    to: email,
    subject: `Application Received`,
    text: `Dear ${firstName} ${familyName},
    
Your application for the position(s) of ${posTitles} has been successfully received by the ECOWAS Community Court of Justice.

Thank you for your interest.

Regards,
ECOWAS CCJ Job Portal`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; line-height: 1.6; color: #333;">
        <h2 style="color: #ad4f2e;">Application Confirmation</h2>
        <p>Dear <strong>${firstName} ${familyName}</strong>,</p>
        <p>Your application for the position(s) of <strong>${posTitles}</strong> has been successfully received by the <strong>ECOWAS Community Court of Justice</strong>.</p>
        <p>Thank you for your interest in working with us.</p>
        <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;" />
        <p style="font-size: 12px; color: #999;">This is an automated email. Please do not reply.</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ Confirmation email sent to ${email}`);
  } catch (err) {
    console.error("❌ Failed to send confirmation email:", err.message);
  }
}
