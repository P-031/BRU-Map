// ระบบส่งอีเมล BRU MAP — ยืนยันคำขอ / แจ้ง admin / แจ้งผลอนุมัติ
import nodemailer from "nodemailer";

export type EmailResult = {
  sent: boolean;
  error?: string;
};

function isEmailConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getAdminEmail(): string {
  return process.env.ADMIN_EMAIL ?? "admin@bru.ac.th";
}

function getFromAddress(): string {
  return process.env.MAIL_FROM ?? "BRU MAP <noreply@bru.ac.th>";
}

function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

function buildEmailLayout(title: string, bodyHtml: string): string {
  return `
    <!DOCTYPE html>
    <html lang="th">
      <body style="margin:0;padding:0;background:#f8f9fa;font-family:Arial,Helvetica,sans-serif;">
        <div style="max-width:560px;margin:24px auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e8eaed;">
          <div style="background:#202124;color:#ffffff;padding:20px 24px;">
            <div style="font-size:13px;opacity:0.85;margin-bottom:4px;">BRU MAP</div>
            <div style="font-size:20px;font-weight:700;">${escapeHtml(title)}</div>
          </div>
          <div style="padding:24px;color:#202124;line-height:1.6;font-size:15px;">
            ${bodyHtml}
          </div>
          <div style="padding:16px 24px;background:#f8f9fa;color:#70757a;font-size:13px;">
            อีเมลนี้ส่งอัตโนมัติจากระบบ BRU MAP — กรุณาอย่าตอบกลับ
          </div>
        </div>
      </body>
    </html>
  `;
}

function infoTable(rows: Array<[string, string]>): string {
  const tr = rows
    .map(
      ([label, value]) => `
      <tr>
        <td style="padding:8px 0;color:#70757a;width:100px;vertical-align:top;">${escapeHtml(label)}</td>
        <td style="padding:8px 0;color:#202124;"><strong>${escapeHtml(value)}</strong></td>
      </tr>`
    )
    .join("");

  return `<table style="width:100%;border-collapse:collapse;margin:16px 0;">${tr}</table>`;
}

async function deliverMail(input: {
  to: string;
  subject: string;
  text: string;
  html: string;
}): Promise<EmailResult> {
  if (!isEmailConfigured()) {
    console.log("[Email dev mode - SMTP not configured]");
    console.log(`To: ${input.to}`);
    console.log(`Subject: ${input.subject}`);
    console.log(input.text);
    return { sent: false, error: "SMTP ยังไม่ได้ตั้งค่าใน .env.local" };
  }

  try {
    const transporter = createTransporter();
    await transporter.verify();
    await transporter.sendMail({
      from: getFromAddress(),
      to: input.to,
      subject: input.subject,
      text: input.text,
      html: input.html,
    });
    return { sent: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "ส่งอีเมลไม่สำเร็จ";
    console.error("Email send error:", error);
    return { sent: false, error: message };
  }
}

type ActivityEmailDetails = {
  to: string;
  requesterName: string | null;
  title: string;
  schedule: string;
  locationLine: string;
  description?: string | null;
};

// อีเมลยืนยันเมื่อผู้ใช้ยื่นคำขอสำเร็จ
export async function sendActivitySubmittedEmail(input: ActivityEmailDetails): Promise<EmailResult> {
  const greeting = input.requesterName ? `เรียน คุณ${input.requesterName}` : "เรียน ผู้ใช้งาน";
  const subject = `[BRU MAP] รับคำขอกิจกรรมแล้ว: ${input.title}`;

  const text = [
    greeting,
    "",
    "ระบบได้รับคำขอแนะนำกิจกรรมของคุณแล้ว และอยู่ระหว่างรอ admin ตรวจสอบ",
    "",
    `กิจกรรม: ${input.title}`,
    `สถานที่: ${input.locationLine}`,
    `เวลา: ${input.schedule}`,
    input.description ? `รายละเอียด: ${input.description}` : "",
    "",
    "คุณจะได้รับอีเมลแจ้งผลอีกครั้งเมื่อ admin อนุมัติหรือไม่อนุมัติ",
    "",
    "— BRU MAP",
  ]
    .filter(Boolean)
    .join("\n");

  const rows: Array<[string, string]> = [
    ["กิจกรรม", input.title],
    ["สถานที่", input.locationLine],
    ["เวลา", input.schedule],
  ];
  if (input.description) rows.push(["รายละเอียด", input.description]);

  const html = buildEmailLayout(
    "รับคำขอกิจกรรมแล้ว",
    `
      <p>${escapeHtml(greeting)}</p>
      <p>ระบบได้รับคำขอแนะนำกิจกรรมของคุณแล้ว และอยู่ระหว่าง<strong>รอ admin ตรวจสอบ</strong></p>
      ${infoTable(rows)}
      <p style="color:#70757a;font-size:14px;">คุณจะได้รับอีเมลแจ้งผลอีกครั้งเมื่อ admin ตัดสินแล้ว</p>
    `
  );

  return deliverMail({ to: input.to, subject, text, html });
}

// แจ้ง admin ว่ามีคำขอใหม่
export async function sendAdminNewRequestEmail(input: ActivityEmailDetails & { requestId: number }): Promise<EmailResult> {
  const subject = `[BRU MAP Admin] คำขอกิจกรรมใหม่: ${input.title}`;
  const adminUrl = process.env.NEXT_PUBLIC_APP_URL
    ? `${process.env.NEXT_PUBLIC_APP_URL}/admin/requests`
    : "http://localhost:3000/admin/requests";

  const text = [
    "มีคำขอแนะนำกิจกรรมใหม่รออนุมัติ",
    "",
    `ผู้ยื่น: ${input.requesterName ?? "-"} (${input.to})`,
    `กิจกรรม: ${input.title}`,
    `สถานที่: ${input.locationLine}`,
    `เวลา: ${input.schedule}`,
    "",
    `ตรวจสอบที่: ${adminUrl}`,
    "",
    "— BRU MAP",
  ].join("\n");

  const html = buildEmailLayout(
    "คำขอกิจกรรมใหม่",
    `
      <p>มีคำขอแนะนำกิจกรรมใหม่รออนุมัติ</p>
      ${infoTable([
        ["ผู้ยื่น", `${input.requesterName ?? "-"} (${input.to})`],
        ["กิจกรรม", input.title],
        ["สถานที่", input.locationLine],
        ["เวลา", input.schedule],
      ])}
      <p><a href="${adminUrl}" style="display:inline-block;padding:12px 20px;background:#202124;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;">เปิดหน้า Admin</a></p>
    `
  );

  return deliverMail({ to: getAdminEmail(), subject, text, html });
}

// แจ้งผู้ขอเมื่อ admin อนุมัติ/ปฏิเสธ
export async function sendActivityReviewEmail(input: {
  to: string;
  requesterName: string | null;
  title: string;
  status: "approved" | "rejected";
  adminNote: string | null;
  schedule: string;
  locationLine: string;
}): Promise<EmailResult> {
  const isApproved = input.status === "approved";
  const subject = isApproved
    ? `[BRU MAP] อนุมัติกิจกรรม: ${input.title}`
    : `[BRU MAP] ไม่อนุมัติกิจกรรม: ${input.title}`;

  const greeting = input.requesterName ? `เรียน คุณ${input.requesterName}` : "เรียน ผู้ใช้งาน";
  const resultText = isApproved
    ? "คำขอแนะนำกิจกรรมของคุณได้รับการอนุมัติแล้ว"
    : "คำขอแนะนำกิจกรรมของคุณไม่ได้รับการอนุมัติ";

  const text = [
    greeting,
    "",
    resultText,
    "",
    `กิจกรรม: ${input.title}`,
    `สถานที่: ${input.locationLine}`,
    `เวลา: ${input.schedule}`,
    input.adminNote ? `หมายเหตุจาก admin: ${input.adminNote}` : "",
    "",
    isApproved
      ? "กิจกรรมจะแสดงในหน้ากิจกรรมแนะนำของ BRU MAP"
      : "หากมีข้อสงสัย กรุณาติดต่อผู้ดูแลระบบ",
    "",
    "— BRU MAP",
  ]
    .filter(Boolean)
    .join("\n");

  const rows: Array<[string, string]> = [
    ["กิจกรรม", input.title],
    ["สถานที่", input.locationLine],
    ["เวลา", input.schedule],
    ["ผลการพิจารณา", isApproved ? "อนุมัติ" : "ไม่อนุมัติ"],
  ];
  if (input.adminNote) rows.push(["หมายเหตุ", input.adminNote]);

  const html = buildEmailLayout(
    isApproved ? "อนุมัติกิจกรรมแล้ว" : "ไม่อนุมัติกิจกรรม",
    `
      <p>${escapeHtml(greeting)}</p>
      <p style="font-size:16px;color:${isApproved ? "#188038" : "#d93025"};"><strong>${escapeHtml(resultText)}</strong></p>
      ${infoTable(rows)}
      <p style="color:#70757a;font-size:14px;">
        ${isApproved ? "กิจกรรมจะแสดงในหน้ากิจกรรมแนะนำของ BRU MAP" : "หากมีข้อสงสัย กรุณาติดต่อผู้ดูแลระบบ"}
      </p>
    `
  );

  return deliverMail({ to: input.to, subject, text, html });
}

export function getEmailConfigStatus() {
  return {
    configured: isEmailConfigured(),
    adminEmail: getAdminEmail(),
  };
}
