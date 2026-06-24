<?php

namespace App\Services;

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\SMTP;
use PHPMailer\PHPMailer\Exception;

class MailService
{
    private function make(): PHPMailer
    {
        $mail = new PHPMailer(true);

        if (config('mail.mailer') === 'smtp') {
            $mail->isSMTP();
            $mail->Host       = config('mail.mailers.smtp.host');
            $mail->Port       = (int) config('mail.mailers.smtp.port');
            $mail->SMTPAuth   = filled(config('mail.mailers.smtp.username'));
            $mail->Username   = config('mail.mailers.smtp.username') ?? '';
            $mail->Password   = config('mail.mailers.smtp.password') ?? '';

            $enc = strtolower(config('mail.mailers.smtp.encryption') ?? '');
            if ($enc === 'ssl') {
                $mail->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS;
            } elseif ($enc === 'tls') {
                $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
            } else {
                $mail->SMTPAutoTLS = false;
                $mail->SMTPSecure  = '';
            }
        } else {
            $mail->isSendmail();
        }

        $mail->CharSet  = 'UTF-8';
        $mail->setFrom(
            config('mail.from.address', 'noreply@smarttrash.local'),
            config('mail.from.name', 'SmartTrash Gov')
        );

        return $mail;
    }

    public function sendVerifikasi(string $toEmail, string $toName, string $token): void
    {
        $url  = rtrim(config('app.url'), '/') . '/verifikasi-email/' . $token;
        $mail = $this->make();

        $mail->addAddress($toEmail, $toName);
        $mail->Subject = 'Verifikasi Email Akun SmartTrash Gov Anda';
        $mail->isHTML(true);
        $mail->Body    = $this->htmlVerifikasi($toName, $url);
        $mail->AltBody = "Halo {$toName},\n\nKlik link berikut untuk verifikasi email Anda:\n{$url}\n\nLink berlaku 24 jam.\n\nSmartTrash Gov";

        $mail->send();
    }

    private function htmlVerifikasi(string $nama, string $url): string
    {
        return <<<HTML
<!DOCTYPE html>
<html lang="id">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#064e3b;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 20px;">
    <tr><td align="center">
      <table width="520" cellpadding="0" cellspacing="0"
             style="background:rgba(255,255,255,0.95);border-radius:20px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,0.3);">
        <!-- Header -->
        <tr>
          <td style="background:linear-gradient(135deg,#064e3b,#047857);padding:32px 40px;text-align:center;">
            <div style="font-size:40px;margin-bottom:8px;">♻️</div>
            <h1 style="color:#fff;font-size:22px;margin:0;font-weight:700;">SmartTrash Gov</h1>
            <p style="color:rgba(255,255,255,0.7);font-size:13px;margin:4px 0 0;">Surabaya Smart Waste Management</p>
          </td>
        </tr>
        <!-- Body -->
        <tr>
          <td style="padding:36px 40px;">
            <h2 style="color:#064e3b;font-size:20px;margin:0 0 12px;">Verifikasi Email Anda</h2>
            <p style="color:#374151;font-size:15px;line-height:1.6;margin:0 0 16px;">
              Halo <strong>{$nama}</strong>,
            </p>
            <p style="color:#374151;font-size:15px;line-height:1.6;margin:0 0 28px;">
              Terima kasih telah mendaftar di SmartTrash Gov. Klik tombol di bawah untuk memverifikasi alamat email Anda dan mengaktifkan akun.
            </p>
            <!-- CTA Button -->
            <div style="text-align:center;margin-bottom:28px;">
              <a href="{$url}"
                 style="display:inline-block;padding:14px 36px;background:linear-gradient(135deg,#059669,#047857);color:#fff;font-size:16px;font-weight:700;text-decoration:none;border-radius:12px;box-shadow:0 4px 15px rgba(5,150,105,0.4);">
                ✅ Verifikasi Email Saya
              </a>
            </div>
            <p style="color:#6b7280;font-size:13px;text-align:center;margin:0 0 8px;">
              Link ini berlaku selama <strong>24 jam</strong>.
            </p>
            <p style="color:#9ca3af;font-size:12px;text-align:center;margin:0 0 24px;">
              Jika tombol tidak berfungsi, salin URL berikut ke browser:<br>
              <span style="color:#059669;word-break:break-all;">{$url}</span>
            </p>
            <hr style="border:none;border-top:1px solid #e5e7eb;margin:0 0 20px;">
            <p style="color:#9ca3af;font-size:12px;margin:0;">
              Jika Anda tidak mendaftar di SmartTrash Gov, abaikan email ini.
            </p>
          </td>
        </tr>
        <!-- Footer -->
        <tr>
          <td style="background:#f9fafb;padding:16px 40px;text-align:center;border-top:1px solid #e5e7eb;">
            <p style="color:#9ca3af;font-size:12px;margin:0;">
              © 2026 SmartTrash Gov · Dinas Lingkungan Hidup Kota Surabaya
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>
HTML;
    }
}
