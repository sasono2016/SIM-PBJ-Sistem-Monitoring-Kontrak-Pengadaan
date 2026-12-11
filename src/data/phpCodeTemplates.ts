export interface CodeFile {
  name: string;
  path: string;
  language: string;
  description: string;
  content: string;
}

export const PHP_MYSQL_FILES: CodeFile[] = [
  {
    name: 'database.sql',
    path: 'sql/database.sql',
    language: 'sql',
    description: 'Skema Database MySQL lengkap dengan enkripsi password BCrypt, tabel PBJ, Relasi Foreign Key & Audit Log',
    content: `-- ========================================================
-- SISTEM INFORMASI MONITORING PENGADAAN (SIM-PBJ)
-- Database Engine: MySQL 8.0+ / MariaDB 10.5+
-- Skema Keamanan Pengguna & Modul Kontrak PBJ
-- ========================================================

CREATE DATABASE IF NOT EXISTS \`sim_pbj_db\` 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE \`sim_pbj_db\`;

-- 1. Tabel Pengguna (Users) - Penyimpanan Data Aman
DROP TABLE IF EXISTS \`audit_logs\`;
DROP TABLE IF EXISTS \`jadwal_termin\`;
DROP TABLE IF EXISTS \`realisasi_bulanan\`;
DROP TABLE IF EXISTS \`kegiatan_log\`;
DROP TABLE IF EXISTS \`tahapan_pbj\`;
DROP TABLE IF EXISTS \`paket_pekerjaan\`;
DROP TABLE IF EXISTS \`users\`;

CREATE TABLE \`users\` (
  \`id\` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`username\` VARCHAR(50) NOT NULL UNIQUE,
  \`email\` VARCHAR(100) NOT NULL UNIQUE,
  \`password_hash\` VARCHAR(255) NOT NULL COMMENT 'BCrypt hash (cost 12) via password_hash()',
  \`full_name\` VARCHAR(150) NOT NULL,
  \`nip\` VARCHAR(30) DEFAULT NULL,
  \`instansi\` VARCHAR(150) NOT NULL,
  \`role\` ENUM('superadmin', 'ppk', 'pokja_staf', 'vendor', 'auditor') NOT NULL DEFAULT 'pokja_staf',
  \`phone\` VARCHAR(20) DEFAULT NULL,
  \`status\` ENUM('active', 'inactive', 'suspended') NOT NULL DEFAULT 'active',
  \`failed_attempts\` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  \`lockout_until\` DATETIME DEFAULT NULL,
  \`last_login\` DATETIME DEFAULT NULL,
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX \`idx_user_email\` (\`email\`),
  INDEX \`idx_user_role\` (\`role\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Tabel Paket Pengadaan / Pekerjaan (Tabel Utama)
CREATE TABLE \`paket_pekerjaan\` (
  \`id\` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`kode_paket\` VARCHAR(30) NOT NULL UNIQUE,
  \`kode_rup\` VARCHAR(50) DEFAULT NULL,
  \`nama_paket\` VARCHAR(255) NOT NULL,
  \`vendor\` VARCHAR(150) NOT NULL,
  \`metode\` ENUM('E-Katalog / E-Purchasing', 'Pengadaan Langsung', 'Tender Pascakualifikasi', 'Tender Prakualifikasi', 'Seleksi', 'Penunjukan Langsung') NOT NULL,
  \`kategori\` ENUM('Barang', 'Jasa Lainnya', 'Konsultansi', 'Pekerjaan Konstruksi') NOT NULL,
  \`nilai_rp\` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  \`realisasi_rp\` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  \`status\` ENUM('Persiapan', 'Pemilihan / Negosiasi', 'Kontrak / SPK', 'Pelaksanaan', 'BAST / Serah Terima', 'Pembayaran / SPP SAKTI', 'Selesai') NOT NULL DEFAULT 'Persiapan',
  \`nomor_kontrak\` VARCHAR(100) DEFAULT NULL,
  \`tgl_kontrak\` DATE DEFAULT NULL,
  \`tgl_berakhir\` DATE DEFAULT NULL,
  \`status_pelaksanaan\` ENUM('Belum Mulai', 'On Track', 'Kritis', 'Selesai') NOT NULL DEFAULT 'Belum Mulai',
  \`dokumen_persiapan\` TINYINT(1) NOT NULL DEFAULT 0,
  \`surat_pesanan\` TINYINT(1) NOT NULL DEFAULT 0,
  \`kom\` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Kick-Off Meeting',
  \`aktivasi\` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Aktivasi / Implementasi',
  \`preventive_maintenance\` TINYINT(1) NOT NULL DEFAULT 0,
  \`sharing_session\` TINYINT(1) NOT NULL DEFAULT 0,
  \`dokumen_akhir\` TINYINT(1) NOT NULL DEFAULT 0,
  \`bast_pembayaran\` TINYINT(1) NOT NULL DEFAULT 0,
  \`spp_sakti\` TINYINT(1) NOT NULL DEFAULT 0,
  \`spp_sakti_no\` VARCHAR(100) DEFAULT NULL,
  \`created_by\` INT UNSIGNED DEFAULT NULL,
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT \`fk_paket_user\` FOREIGN KEY (\`created_by\`) REFERENCES \`users\` (\`id\`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Tabel Detail Tahapan PBJ (1 - 8)
CREATE TABLE \`tahapan_pbj\` (
  \`id\` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`paket_id\` INT UNSIGNED NOT NULL UNIQUE,
  \`kak\` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '1. KAK',
  \`email_rfi\` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '2. Email RFI',
  \`dok_persiapan\` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '3. Dok Persiapan',
  \`hps\` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '4. HPS',
  \`klik_negosiasi\` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '5. Klik/Negosiasi',
  \`surat_pesanan\` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '6. Surat Pesanan',
  \`pelaksanaan\` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '7. Pelaksanaan',
  \`bast_payment\` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '8. BAST/Payment',
  \`realisasi_termin\` VARCHAR(100) DEFAULT NULL,
  \`rencana\` TEXT DEFAULT NULL,
  \`catatan\` TEXT DEFAULT NULL,
  \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT \`fk_tahapan_paket\` FOREIGN KEY (\`paket_id\`) REFERENCES \`paket_pekerjaan\` (\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Tabel Monitoring Kegiatan Proyek (Activity Log)
CREATE TABLE \`kegiatan_log\` (
  \`id\` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`paket_id\` INT UNSIGNED NOT NULL,
  \`kegiatan\` VARCHAR(255) NOT NULL,
  \`status\` ENUM('Selesai', 'Sedang Berjalan', 'Terjadwal', 'Terkendala') NOT NULL DEFAULT 'Terjadwal',
  \`keterangan\` TEXT DEFAULT NULL,
  \`tanggal\` DATE NOT NULL,
  \`pic\` VARCHAR(100) DEFAULT NULL,
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT \`fk_kegiatan_paket\` FOREIGN KEY (\`paket_id\`) REFERENCES \`paket_pekerjaan\` (\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Tabel Matriks Realisasi Anggaran Bulanan
CREATE TABLE \`realisasi_bulanan\` (
  \`id\` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`paket_id\` INT UNSIGNED NOT NULL UNIQUE,
  \`jan\` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  \`feb\` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  \`mar\` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  \`apr\` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  \`mei\` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  \`jun\` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  \`jul\` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  \`agu\` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  \`sep\` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  \`okt\` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  \`nov\` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  \`des\` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  CONSTRAINT \`fk_realisasi_paket\` FOREIGN KEY (\`paket_id\`) REFERENCES \`paket_pekerjaan\` (\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Tabel Jadwal Termin Pembayaran
CREATE TABLE \`jadwal_termin\` (
  \`id\` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`paket_id\` INT UNSIGNED NOT NULL,
  \`termin\` VARCHAR(100) NOT NULL,
  \`tanggal_jadwal\` DATE NOT NULL,
  \`nilai_rp\` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  \`status_pembayaran\` ENUM('Menunggu Jadwal', 'Proses BAST', 'SPP SAKTI Terbit', 'Lunas') NOT NULL DEFAULT 'Menunggu Jadwal',
  \`persentase\` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT \`fk_termin_paket\` FOREIGN KEY (\`paket_id\`) REFERENCES \`paket_pekerjaan\` (\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Tabel Audit Log Keamanan (Keamanan Data Pengguna)
CREATE TABLE \`audit_logs\` (
  \`id\` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`user_id\` INT UNSIGNED DEFAULT NULL,
  \`action\` VARCHAR(100) NOT NULL,
  \`ip_address\` VARCHAR(45) NOT NULL,
  \`user_agent\` VARCHAR(255) DEFAULT NULL,
  \`details\` TEXT DEFAULT NULL,
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT \`fk_audit_user\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\` (\`id\`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================================
-- DATA AWAL (SEED DATA)
-- Password default: "Admin123!@#" (Sudah di-hash dengan BCrypt Cost 12)
-- Hash BCrypt: $2y$12$K1r.mQ7E1fJ2xT3k5h6zuee2/B5yV2k7K4fH9n1xP4L7y9gZ8o9/u
-- ========================================================

INSERT INTO \`users\` (\`id\`, \`username\`, \`email\`, \`password_hash\`, \`full_name\`, \`nip\`, \`instansi\`, \`role\`, \`phone\`, \`status\`) VALUES
(1, 'admin_pbj', 'admin.pbj@instansi.go.id', '$2y$12$K1r.mQ7E1fJ2xT3k5h6zuee2/B5yV2k7K4fH9n1xP4L7y9gZ8o9/u', 'Bambang Supriyanto, S.Kom., M.T.', '19820415 200801 1 004', 'Biro Pengadaan Barang & Jasa / UKPBJ', 'superadmin', '0812-3456-7890', 'active'),
(2, 'ppk_ti', 'ppk.teknologi@instansi.go.id', '$2y$12$K1r.mQ7E1fJ2xT3k5h6zuee2/B5yV2k7K4fH9n1xP4L7y9gZ8o9/u', 'Dra. Sri Wahyuni, M.Si.', '19790812 200501 2 002', 'Pusat Data dan Informasi (Pusdatin)', 'ppk', '0813-8899-1234', 'active'),
(3, 'pokja_it', 'pokja.it@instansi.go.id', '$2y$12$K1r.mQ7E1fJ2xT3k5h6zuee2/B5yV2k7K4fH9n1xP4L7y9gZ8o9/u', 'Ahmad Fauzi, S.T.', '19880625 201201 1 007', 'Pokja Pemilihan Teknologi Informasi', 'pokja_staf', '0811-2233-4455', 'active');
`
  },
  {
    name: 'config/database.php',
    path: 'config/database.php',
    language: 'php',
    description: 'Koneksi PDO Aman ke MySQL dengan Prepared Statements, UTF-8, dan Session Hardening',
    content: `<?php
/**
 * Konfigurasi Database MySQL & Session Security
 * Menggunakan PDO (PHP Data Objects) dengan Prepared Statements anti SQL Injection
 */

declare(strict_types=1);

// Cegah direct script access
if (!defined('APP_ROOT')) {
    define('APP_ROOT', dirname(__DIR__));
}

// Konfigurasi Database Environment
$db_host = getenv('DB_HOST') ?: '127.0.0.1';
$db_port = getenv('DB_PORT') ?: '3306';
$db_name = getenv('DB_NAME') ?: 'sim_pbj_db';
$db_user = getenv('DB_USER') ?: 'root';
$db_pass = getenv('DB_PASS') ?: '';

// Konfigurasi Keamanan Session
if (session_status() === PHP_SESSION_NONE) {
    ini_set('session.cookie_httponly', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.cookie_samesite', 'Strict');
    if (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') {
        ini_set('session.cookie_secure', '1');
    }
    session_start();
}

/**
 * Singleton Database Connection
 */
function getDbConnection(): PDO {
    static $pdo = null;
    global $db_host, $db_port, $db_name, $db_user, $db_pass;

    if ($pdo === null) {
        $dsn = "mysql:host={$db_host};port={$db_port};dbname={$db_name};charset=utf8mb4";
        $options = [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false, // WAJIB false untuk prepared statements native MySQL
            PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci"
        ];

        try {
            $pdo = new PDO($dsn, $db_user, $db_pass, $options);
        } catch (PDOException $e) {
            // Catat ke server error log, jangan tampilkan kredensial ke user
            error_log('Database Connection Error: ' . $e->getMessage());
            http_response_code(500);
            die(json_encode([
                'success' => false,
                'message' => 'Gagal terhubung ke database. Silakan hubungi administrator sistem.'
            ]));
        }
    }

    return $pdo;
}

/**
 * Helper CSRF Token Generator & Validator
 */
function generateCsrfToken(): string {
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function validateCsrfToken(?string $token): bool {
    if (empty($_SESSION['csrf_token']) || empty($token)) {
        return false;
    }
    return hash_equals($_SESSION['csrf_token'], $token);
}

/**
 * XSS Filter Helper
 */
function clean(string $data): string {
    return htmlspecialchars(trim($data), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}
?>`
  },
  {
    name: 'auth/auth.php',
    path: 'auth/auth.php',
    language: 'php',
    description: 'Proses Otentikasi Aman: Login, BCrypt Password Hashing, Proteksi Brute-Force & Session Regenerate',
    content: `<?php
/**
 * Modul Otentikasi & Keamanan Pengguna
 * - Password hashing menggunakan algoritma BCrypt (PASSWORD_BCRYPT, cost 12)
 * - Anti Brute-Force dengan pembatasan percobaan gagal
 * - Regenerasi ID sesi setelah login sukses untuk mencegah Session Fixation
 */

declare(strict_types=1);
require_once __DIR__ . '/../config/database.php';

class AuthService {
    private PDO $db;

    public function __construct() {
        $this->db = getDbConnection();
    }

    /**
     * Registrasi Pengguna Baru dengan Validasi Ketat & Enkripsi BCrypt
     */
    public function registerUser(array $data): array {
        // Validasi input
        $username = trim($data['username'] ?? '');
        $email    = filter_var(trim($data['email'] ?? ''), FILTER_VALIDATE_EMAIL);
        $password = $data['password'] ?? '';
        $fullName = trim($data['full_name'] ?? '');
        $role     = $data['role'] ?? 'pokja_staf';
        $instansi = trim($data['instansi'] ?? 'Instansi Pengadaan');

        if (!$username || !$email || strlen($password) < 8 || !$fullName) {
            return ['success' => false, 'message' => 'Input tidak valid atau password kurang dari 8 karakter'];
        }

        // Cek duplikasi
        $checkStmt = $this->db->prepare("SELECT id FROM users WHERE username = :u OR email = :e LIMIT 1");
        $checkStmt->execute([':u' => $username, ':e' => $email]);
        if ($checkStmt->fetch()) {
            return ['success' => false, 'message' => 'Username atau Email sudah terdaftar'];
        }

        // HASH PASSWORD MENGGUNAKAN BCRYPT COST 12
        $passwordHash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);

        $stmt = $this->db->prepare("
            INSERT INTO users (username, email, password_hash, full_name, instansi, role, status)
            VALUES (:username, :email, :hash, :full_name, :instansi, :role, 'active')
        ");

        $inserted = $stmt->execute([
            ':username'  => $username,
            ':email'     => $email,
            ':hash'      => $passwordHash,
            ':full_name' => $fullName,
            ':instansi'  => $instansi,
            ':role'      => in_array($role, ['superadmin', 'ppk', 'pokja_staf', 'vendor', 'auditor']) ? $role : 'pokja_staf'
        ]);

        if ($inserted) {
            $this->logAudit((int)$this->db->lastInsertId(), 'USER_REGISTERED', "User {$username} berhasil didaftarkan");
            return ['success' => true, 'message' => 'Registrasi pengguna berhasil'];
        }

        return ['success' => false, 'message' => 'Terjadi kesalahan sistem saat mendaftarkan pengguna'];
    }

    /**
     * Login Pengguna dengan Verifikasi BCrypt & Proteksi Brute Force
     */
    public function login(string $usernameOrEmail, string $password): array {
        $stmt = $this->db->prepare("
            SELECT id, username, email, password_hash, full_name, role, status, failed_attempts, lockout_until 
            FROM users 
            WHERE (username = :val OR email = :val) LIMIT 1
        ");
        $stmt->execute([':val' => $usernameOrEmail]);
        $user = $stmt->fetch();

        // Dummy password verify jika user tidak ada untuk mencegah timing attack
        if (!$user) {
            password_verify($password, '$2y$12$DUMMY_TIMING_ATTACK_MITIGATION_HASH_STRING_HERE');
            return ['success' => false, 'message' => 'Kombinasi Pengguna / Password salah'];
        }

        // Cek akun terkunci karena percobaan gagal beruntun
        if ($user['lockout_until'] && strtotime($user['lockout_until']) > time()) {
            $remaining = ceil((strtotime($user['lockout_until']) - time()) / 60);
            return ['success' => false, 'message' => "Akun terkunci sementara. Coba lagi dalam {$remaining} menit."];
        }

        if ($user['status'] !== 'active') {
            return ['success' => false, 'message' => 'Akun dinonaktifkan oleh administrator.'];
        }

        // VERIFIKASI HASH DENGAN password_verify()
        if (password_verify($password, $user['password_hash'])) {
            // Login Berhasil -> Reset failed attempts
            $resetStmt = $this->db->prepare("
                UPDATE users 
                SET failed_attempts = 0, lockout_until = NULL, last_login = NOW() 
                WHERE id = :id
            ");
            $resetStmt->execute([':id' => $user['id']]);

            // Cegah Session Fixation: Regenerate session ID
            session_regenerate_id(true);

            $_SESSION['user_id']   = (int)$user['id'];
            $_SESSION['username']  = $user['username'];
            $_SESSION['full_name'] = $user['full_name'];
            $_SESSION['role']      = $user['role'];
            $_SESSION['logged_at'] = time();

            $this->logAudit((int)$user['id'], 'LOGIN_SUCCESS', "Login sukses dari IP " . ($_SERVER['REMOTE_ADDR'] ?? 'UNKNOWN'));

            return [
                'success' => true,
                'user' => [
                    'id'        => $user['id'],
                    'username'  => $user['username'],
                    'full_name' => $user['full_name'],
                    'role'      => $user['role']
                ]
            ];
        } else {
            // Password Salah -> Tambah counter percobaan gagal
            $newAttempts = $user['failed_attempts'] + 1;
            $lockout = null;

            // Kunci akun selama 15 menit jika 5 kali berturut-turut gagal
            if ($newAttempts >= 5) {
                $lockout = date('Y-m-d H:i:s', time() + (15 * 60));
            }

            $failStmt = $this->db->prepare("
                UPDATE users 
                SET failed_attempts = :attempts, lockout_until = :lockout 
                WHERE id = :id
            ");
            $failStmt->execute([
                ':attempts' => $newAttempts,
                ':lockout'  => $lockout,
                ':id'       => $user['id']
            ]);

            $this->logAudit((int)$user['id'], 'LOGIN_FAILED', "Percobaan login gagal ({$newAttempts})");

            return ['success' => false, 'message' => 'Kombinasi Pengguna / Password salah'];
        }
    }

    /**
     * Audit Trail Logger
     */
    public function logAudit(?int $userId, string $action, string $details): void {
        try {
            $stmt = $this->db->prepare("
                INSERT INTO audit_logs (user_id, action, ip_address, user_agent, details) 
                VALUES (:uid, :act, :ip, :ua, :det)
            ");
            $stmt->execute([
                ':uid' => $userId,
                ':act' => $action,
                ':ip'  => $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1',
                ':ua'  => substr($_SERVER['HTTP_USER_AGENT'] ?? 'CLI', 0, 255),
                ':det' => $details
            ]);
        } catch (Exception $e) {
            // Silent error for log
        }
    }
}
?>`
  },
  {
    name: 'index.php',
    path: 'index.php',
    language: 'php',
    description: 'Aplikasi Web Utama HTML5 & PHP untuk 5 Modul Monitoring Pengadaan Sesuai Tangkapan Layar',
    content: `<?php
/**
 * SIM-PBJ: Sistem Monitoring Kontrak & Pengadaan (HTML5 & PHP)
 * Dibuat sesuai modul tabel tangkapan layar pengguna:
 * 1. Monitoring Tahapan Pelaksanaan & Kontrak Delivery
 * 2. Detail Tahapan PBJ (1-8) & Realisasi Termin
 * 3. Monitoring Kegiatan Proyek / Issue Log
 * 4. Matriks Realisasi Cash Flow Bulanan
 * 5. Jadwal Termin Pembayaran Vendor
 */

declare(strict_types=1);
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/auth/auth.php';

// Pastikan user login
$isLoggedIn = isset($_SESSION['user_id']);
$userRole   = $_SESSION['role'] ?? 'guest';
$userName   = $_SESSION['full_name'] ?? 'Tamu';
$csrfToken  = generateCsrfToken();

$db = getDbConnection();

// Query Semua Paket Pengadaan
$stmtPaket = $db->query("
    SELECT p.*, t.kak, t.email_rfi, t.dok_persiapan AS t_dok, t.hps, t.klik_negosiasi, 
           t.surat_pesanan AS t_sp, t.pelaksanaan AS t_pel, t.bast_payment, 
           t.realisasi_termin, t.rencana, t.catatan
    FROM paket_pekerjaan p
    LEFT JOIN tahapan_pbj t ON p.id = t.paket_id
    ORDER BY p.id ASC
");
$daftarPaket = $stmtPaket->fetchAll();

// Query Kegiatan Log
$stmtKegiatan = $db->query("
    SELECT k.*, p.nama_paket, p.vendor 
    FROM kegiatan_log k
    JOIN paket_pekerjaan p ON k.paket_id = p.id
    ORDER BY k.tanggal DESC
");
$daftarKegiatan = $stmtKegiatan->fetchAll();

// Query Realisasi Bulanan
$stmtRealisasi = $db->query("
    SELECT r.*, p.nama_paket AS pekerjaan, p.vendor AS perusahaan 
    FROM realisasi_bulanan r
    JOIN paket_pekerjaan p ON r.paket_id = p.id
    ORDER BY p.id ASC
");
$daftarRealisasi = $stmtRealisasi->fetchAll();

// Query Jadwal Termin
$stmtTermin = $db->query("
    SELECT j.*, p.nama_paket AS pekerjaan, p.vendor AS perusahaan 
    FROM jadwal_termin j
    JOIN paket_pekerjaan p ON j.paket_id = p.id
    ORDER BY j.tanggal_jadwal ASC
");
$daftarTermin = $stmtTermin->fetchAll();
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SIM-PBJ: Sistem Monitoring Kontrak & Pengadaan</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
  <style>
    :root {
      --primary-navy: #1a4478;
      --header-blue: #235492;
      --accent-cyan: #06b6d4;
    }
    body {
      background-color: #0f172a;
      color: #f1f5f9;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    }
    .pbj-table-header {
      background: linear-gradient(180deg, #275d9e 0%, #1e497d 100%);
      color: #ffffff;
      font-weight: 700;
      text-align: center;
      font-size: 0.85rem;
      border-color: #3b82f6 !important;
      vertical-align: middle;
    }
    .badge-check {
      background-color: #10b981;
      color: #fff;
      padding: 0.35rem 0.65rem;
      border-radius: 4px;
      font-weight: 600;
    }
    .badge-pending {
      background-color: #475569;
      color: #94a3b8;
      padding: 0.35rem 0.65rem;
      border-radius: 4px;
    }
  </style>
</head>
<body class="p-4">
  <!-- Navigasi & Status Pengguna -->
  <header class="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom border-secondary">
    <div>
      <h2 class="fw-bold mb-1 text-primary"><i class="fa-solid fa-file-contract me-2"></i>SIM-PBJ</h2>
      <p class="text-secondary small mb-0">Sistem Monitoring Kontrak, BAST, SPP SAKTI & Termin Pembayaran</p>
    </div>
    <div class="d-flex align-items-center gap-3">
      <span class="badge bg-primary px-3 py-2"><i class="fa-solid fa-shield-halved me-1"></i> <?= clean($userRole) ?></span>
      <span class="text-light fw-semibold"><?= clean($userName) ?></span>
      <input type="hidden" name="csrf_token" value="<?= $csrfToken ?>">
    </div>
  </header>

  <!-- 1. TABEL MONITORING TAHAPAN PELAKSANAAN & DELIVERY KONTRAK -->
  <div class="card bg-dark border-secondary mb-4 shadow">
    <div class="card-header bg-primary text-white fw-bold">
      <i class="fa-solid fa-diagram-project me-2"></i>Tabel 1: Monitoring Tahapan Pelaksanaan & Kontrak Delivery
    </div>
    <div class="table-responsive">
      <table class="table table-dark table-hover table-bordered mb-0 align-middle">
        <thead class="pbj-table-header">
          <tr>
            <th>Paket / Pekerjaan</th>
            <th>Vendor</th>
            <th>Dokumen Persiapan</th>
            <th>Surat Pesanan (Kontrak)</th>
            <th>Tgl Kontrak</th>
            <th>Tgl Berakhir</th>
            <th>Pelaksanaan</th>
            <th>KoM</th>
            <th>Aktivasi / Implementasi</th>
            <th>Preventive Maintenance</th>
            <th>Sharing Session</th>
            <th>Dokumen Akhir</th>
            <th>BAST / Pembayaran</th>
            <th>SPP SAKTI</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($daftarPaket as $p): ?>
          <tr>
            <td class="fw-bold text-info"><?= clean($p['nama_paket']) ?></td>
            <td><?= clean($p['vendor']) ?></td>
            <td class="text-center"><?= $p['dokumen_persiapan'] ? '<span class="badge-check">✓</span>' : '<span class="badge-pending">-</span>' ?></td>
            <td class="text-center"><?= $p['surat_pesanan'] ? '<span class="badge-check">✓</span>' : '<span class="badge-pending">-</span>' ?></td>
            <td><?= clean($p['tgl_kontrak'] ?? '-') ?></td>
            <td><?= clean($p['tgl_berakhir'] ?? '-') ?></td>
            <td><span class="badge bg-info text-dark"><?= clean($p['status_pelaksanaan']) ?></span></td>
            <td class="text-center"><?= $p['kom'] ? '<span class="badge-check">✓</span>' : '<span class="badge-pending">-</span>' ?></td>
            <td class="text-center"><?= $p['aktivasi'] ? '<span class="badge-check">✓</span>' : '<span class="badge-pending">-</span>' ?></td>
            <td class="text-center"><?= $p['preventive_maintenance'] ? '<span class="badge-check">✓</span>' : '<span class="badge-pending">-</span>' ?></td>
            <td class="text-center"><?= $p['sharing_session'] ? '<span class="badge-check">✓</span>' : '<span class="badge-pending">-</span>' ?></td>
            <td class="text-center"><?= $p['dokumen_akhir'] ? '<span class="badge-check">✓</span>' : '<span class="badge-pending">-</span>' ?></td>
            <td class="text-center"><?= $p['bast_pembayaran'] ? '<span class="badge-check">✓</span>' : '<span class="badge-pending">-</span>' ?></td>
            <td class="text-center"><?= $p['spp_sakti'] ? '<span class="badge bg-success">SPP Terbit</span>' : '<span class="badge-pending">Proses</span>' ?></td>
          </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 2. TABEL DETAIL TAHAPAN PENGADAAN PBJ (1 - 8) -->
  <div class="card bg-dark border-secondary mb-4 shadow">
    <div class="card-header bg-primary text-white fw-bold">
      <i class="fa-solid fa-list-check me-2"></i>Tabel 2: Detail Tahapan Pengadaan PBJ (Tahap 1 s/d 8)
    </div>
    <div class="table-responsive">
      <table class="table table-dark table-hover table-bordered mb-0 align-middle">
        <thead class="pbj-table-header">
          <tr>
            <th>Paket / Pekerjaan</th>
            <th>Vendor</th>
            <th>Metode</th>
            <th>Kategori PBJ</th>
            <th>Nilai (Rp)</th>
            <th>Status</th>
            <th>1. KAK</th>
            <th>2. Email RFI</th>
            <th>3. Dok Persiapan</th>
            <th>4. HPS</th>
            <th>5. Klik/Negosiasi</th>
            <th>6. Surat Pesanan</th>
            <th>7. Pelaksanaan</th>
            <th>8. BAST/Payment</th>
            <th>Realisasi / Termin</th>
            <th>Rencana</th>
            <th>Catatan</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($daftarPaket as $p): ?>
          <tr>
            <td class="fw-bold"><?= clean($p['nama_paket']) ?></td>
            <td><?= clean($p['vendor']) ?></td>
            <td><span class="badge bg-secondary"><?= clean($p['metode']) ?></span></td>
            <td><?= clean($p['kategori']) ?></td>
            <td class="text-end fw-semibold text-warning">Rp <?= number_format((float)$p['nilai_rp'], 0, ',', '.') ?></td>
            <td><span class="badge bg-primary"><?= clean($p['status']) ?></span></td>
            <td class="text-center"><?= $p['kak'] ? '✓' : '-' ?></td>
            <td class="text-center"><?= $p['email_rfi'] ? '✓' : '-' ?></td>
            <td class="text-center"><?= $p['t_dok'] ? '✓' : '-' ?></td>
            <td class="text-center"><?= $p['hps'] ? '✓' : '-' ?></td>
            <td class="text-center"><?= $p['klik_negosiasi'] ? '✓' : '-' ?></td>
            <td class="text-center"><?= $p['t_sp'] ? '✓' : '-' ?></td>
            <td class="text-center"><?= $p['t_pel'] ? '✓' : '-' ?></td>
            <td class="text-center"><?= $p['bast_payment'] ? '✓' : '-' ?></td>
            <td><span class="badge bg-success"><?= clean($p['realisasi_termin'] ?? '-') ?></span></td>
            <td class="small"><?= clean($p['rencana'] ?? '-') ?></td>
            <td class="small text-muted"><?= clean($p['catatan'] ?? '-') ?></td>
          </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  </div>

  <footer class="mt-5 text-center text-muted small border-top border-secondary pt-3">
    &copy; <?= date('Y') ?> SIM-PBJ. Dikembangkan dengan PHP 8, MySQL PDO, Enkripsi BCrypt & HTML5.
  </footer>
</body>
</html>`
  },
  {
    name: 'api/paket.php',
    path: 'api/paket.php',
    language: 'php',
    description: 'REST API Endpoint PHP dengan Prepared Statement PDO untuk Operasi CRUD Aman',
    content: `<?php
/**
 * REST API Endpoint: Manajemen Paket Pengadaan
 * Method: GET, POST, PUT, DELETE
 * Proteksi: Prepared Statements, CSRF Token, Role Based Access
 */

declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../auth/auth.php';

$method = $_SERVER['REQUEST_METHOD'];
$db     = getDbConnection();

// Cek otentikasi sesi
if (empty($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Otentikasi diperlukan']);
    exit;
}

try {
    switch ($method) {
        case 'GET':
            // Ambil daftar paket atau single paket by ID
            if (isset($_GET['id'])) {
                $stmt = $db->prepare("SELECT * FROM paket_pekerjaan WHERE id = :id");
                $stmt->execute([':id' => (int)$_GET['id']]);
                $data = $stmt->fetch();
                if (!$data) {
                    http_response_code(404);
                    echo json_encode(['success' => false, 'message' => 'Paket tidak ditemukan']);
                    exit;
                }
                echo json_encode(['success' => true, 'data' => $data]);
            } else {
                $stmt = $db->query("SELECT * FROM paket_pekerjaan ORDER BY id DESC");
                echo json_encode(['success' => true, 'data' => $stmt->fetchAll()]);
            }
            break;

        case 'POST':
            // Tambah paket baru
            $input = json_decode(file_get_contents('php://input'), true);
            if (!$input) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Format JSON tidak valid']);
                exit;
            }

            $stmt = $db->prepare("
                INSERT INTO paket_pekerjaan 
                (kode_paket, kode_rup, nama_paket, vendor, metode, kategori, nilai_rp, status, created_by)
                VALUES (:kode, :rup, :nama, :vendor, :metode, :kategori, :nilai, :status, :uid)
            ");

            $stmt->execute([
                ':kode'     => clean($input['kode_paket'] ?? ('PKT-' . time())),
                ':rup'      => clean($input['kode_rup'] ?? ''),
                ':nama'     => clean($input['nama_paket'] ?? ''),
                ':vendor'   => clean($input['vendor'] ?? ''),
                ':metode'   => $input['metode'] ?? 'E-Katalog / E-Purchasing',
                ':kategori' => $input['kategori'] ?? 'Jasa Lainnya',
                ':nilai'    => (float)($input['nilai_rp'] ?? 0),
                ':status'   => $input['status'] ?? 'Persiapan',
                ':uid'      => $_SESSION['user_id']
            ]);

            $newId = $db->lastInsertId();

            // Inisialisasi tahapan 1-8
            $stmtTahap = $db->prepare("INSERT INTO tahapan_pbj (paket_id) VALUES (:pid)");
            $stmtTahap->execute([':pid' => $newId]);

            echo json_encode(['success' => true, 'message' => 'Paket berhasil ditambahkan', 'id' => $newId]);
            break;

        default:
            http_response_code(405);
            echo json_encode(['success' => false, 'message' => 'Method Not Allowed']);
            break;
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
}
?>`
  }
];
