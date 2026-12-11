<?php
ob_start(); // PHP uyarılarının JSON çıktısını bozmasını önle

require __DIR__ . '/vendor/autoload.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

header('Content-Type: application/json; charset=utf-8');

function respond(bool $success, string $message, int $code = 200): void {
    ob_clean(); // birikmiş tüm uyarı/hata çıktısını temizle
    http_response_code($code);
    echo json_encode(['success' => $success, 'message' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(false, 'Method not allowed', 405);
}

$name    = trim($_POST['name']    ?? '');
$company = trim($_POST['company'] ?? '');
$email   = trim($_POST['email']   ?? '');
$phone   = trim($_POST['phone']   ?? '');
$subject = trim($_POST['subject'] ?? '');
$message = trim($_POST['message'] ?? '');

// Zorunlu alan kontrolü
$errors = [];
if (empty($name))    $errors[] = 'Ad Soyad';
if (empty($email))   $errors[] = 'E-posta';
if (empty($phone))   $errors[] = 'Telefon';
if (empty($message)) $errors[] = 'Mesaj';

if (!empty($errors)) {
    respond(false, implode(', ', $errors) . ' alanı zorunludur.', 400);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(false, 'Geçersiz e-posta adresi.', 400);
}

$subjectLabels = [
    'demo'   => 'Canlı Demo Talebi',
    'roi'    => 'ROI / Tasarruf Analizi',
    'teknik' => 'Teknik Bilgi',
    'fiyat'  => 'Fiyat Teklifi',
    'destek' => 'Teknik Destek',
    'diger'  => 'Diğer',
];
$subjectText = $subjectLabels[$subject] ?? ($subject ?: 'Belirtilmedi');

// --- Gmail SMTP ayarları ---
define('SMTP_USER', 'fatihirday@gmail.com');
define('SMTP_PASS', 'BURAYA_APP_PASSWORD');   // Google App Password (16 karakter, boşluksuz)
// --------------------------

$mail = new PHPMailer(true);
try {
    $mail->isSMTP();
    $mail->Host       = 'smtp.gmail.com';
    $mail->SMTPAuth   = true;
    $mail->Username   = SMTP_USER;
    $mail->Password   = SMTP_PASS;
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port       = 587;
    $mail->CharSet    = 'UTF-8';

    $mail->setFrom(SMTP_USER, 'EnerjiIzleme İletişim');
    $mail->addAddress('fatihirday@gmail.com');
    $mail->addReplyTo($email, $name);

    $mail->Subject = 'EnerjiIzleme İletişim: ' . $subjectText;
    $mail->isHTML(true);

    $mail->Body = "
<html><body style='font-family:sans-serif;color:#222;'>
<h2 style='color:#0066cc;'>Yeni İletişim Formu Mesajı</h2>
<table style='border-collapse:collapse;width:100%;max-width:500px;'>
  <tr><td style='padding:8px;font-weight:bold;width:120px;'>Ad Soyad</td><td style='padding:8px;'>" . htmlspecialchars($name) . "</td></tr>
  <tr style='background:#f5f5f5;'><td style='padding:8px;font-weight:bold;'>Firma</td><td style='padding:8px;'>" . htmlspecialchars($company ?: 'Belirtilmedi') . "</td></tr>
  <tr><td style='padding:8px;font-weight:bold;'>E-posta</td><td style='padding:8px;'><a href='mailto:" . htmlspecialchars($email) . "'>" . htmlspecialchars($email) . "</a></td></tr>
  <tr style='background:#f5f5f5;'><td style='padding:8px;font-weight:bold;'>Telefon</td><td style='padding:8px;'>" . htmlspecialchars($phone) . "</td></tr>
  <tr><td style='padding:8px;font-weight:bold;'>Konu</td><td style='padding:8px;'>" . htmlspecialchars($subjectText) . "</td></tr>
</table>
<h3 style='margin-top:20px;'>Mesaj</h3>
<p style='background:#f9f9f9;padding:16px;border-left:4px solid #0066cc;'>" . nl2br(htmlspecialchars($message)) . "</p>
</body></html>";

    $mail->AltBody = "Ad: $name\nFirma: $company\nE-posta: $email\nTelefon: $phone\nKonu: $subjectText\n\nMesaj:\n$message";

    $mail->send();
    respond(true, 'Mesajınız iletildi.');
} catch (Exception $e) {
    respond(false, 'Mail gönderilemedi: ' . $mail->ErrorInfo, 500);
}
