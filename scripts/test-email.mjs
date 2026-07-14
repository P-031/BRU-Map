// ทดสอบการตั้งค่า SMTP — node scripts/test-email.mjs you@email.com
import nodemailer from "nodemailer";

const testTo = process.argv[2];

if (!testTo) {
  console.error("Usage: node scripts/test-email.mjs recipient@email.com");
  process.exit(1);
}

const { SMTP_HOST, SMTP_USER, SMTP_PASS, SMTP_PORT, SMTP_SECURE, MAIL_FROM } = process.env;

if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
  console.error("Missing SMTP config. Set SMTP_HOST, SMTP_USER, SMTP_PASS in .env.local");
  process.exit(1);
}

const transporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port: Number(SMTP_PORT ?? 587),
  secure: SMTP_SECURE === "true",
  auth: { user: SMTP_USER, pass: SMTP_PASS },
});

try {
  await transporter.verify();
  console.log("SMTP connection OK");

  const info = await transporter.sendMail({
    from: MAIL_FROM ?? "BRU MAP <noreply@bru.ac.th>",
    to: testTo,
    subject: "[BRU MAP] ทดสอบระบบอีเมล",
    text: "ถ้าคุณได้รับอีเมลนี้ แสดงว่าระบบ SMTP ตั้งค่าถูกต้องแล้ว",
    html: "<p>ถ้าคุณได้รับอีเมลนี้ แสดงว่าระบบ <strong>SMTP</strong> ตั้งค่าถูกต้องแล้ว</p>",
  });

  console.log("Test email sent:", info.messageId);
} catch (error) {
  console.error("Email test failed:", error);
  process.exit(1);
}
