# Secure Full-Stack Web Application

**Course:** 05506260 Full Stack Web Development  
**Semester:** 2/68

## Live Demo
🌐 [https://abovetheskythereisstillanothersky.app](https://abovetheskythereisstillanothersky.app)

---

## System Architecture

```mermaid
flowchart TD
    User -->|HTTPS 443| Nginx
    User -->|HTTP 80 - redirect| Nginx

    subgraph Docker Network
        Nginx[Nginx Container\nserve React static files]
        Backend[Backend Container\nExpress.js :4001]
        MongoDB[MongoDB Container\n:27017]

        Nginx -->|/api/*| Backend
        Backend --> MongoDB
    end
```

ทุก container อยู่ใน Docker network เดียวกัน — มีแค่ Nginx ที่ expose port ออกสู่ภายนอก

### Tech Stack
| Layer | Technology |
|-------|-----------|
| Frontend | React (Vite), Tailwind CSS, React Router, Axios |
| Backend | Node.js, Express.js, JWT |
| Database | MongoDB (Mongoose) |
| Infrastructure | Docker, Docker Compose, Nginx, Let's Encrypt |

---

## Authentication Flow

### 1. Password Login + 2FA

```mermaid
flowchart TD
    A[User กรอก email/password] --> B[Backend verify bcrypt]
    B --> C{พบ user?}
    C -->|ไม่พบ / disabled| D[Return 401]
    C -->|พบ| E[ออก tempToken 5 นาที]
    E --> F{มี 2FA แล้ว?}
    F -->|ยังไม่มี| G[Setup 2FA - Scan QR Code]
    F -->|มีแล้ว| H[กรอก OTP 6 หลัก]
    G --> H
    H --> I{OTP ถูกต้อง?}
    I -->|ไม่| D
    I -->|ใช่| J[ออก Access Token 15m + Refresh Token 7d\nเก็บใน HttpOnly Cookie]
```

### 2. GitHub SSO
```
User กด "Login with GitHub"
        ↓
Redirect ไป GitHub OAuth
        ↓
GitHub redirect กลับพร้อม code
        ↓
Backend แลก code เป็น access token
        ↓
ดึง github_id จาก GitHub API
        ↓
หา user ที่ผูก github_id นั้น
        ↓
ออก Access Token 15 นาที + Refresh Token 7 วัน (HttpOnly Cookie)
```

### Security Measures ใน Authentication
- **bcrypt** cost factor 10 — hash password ก่อนเก็บ
- **Timing attack prevention** — รัน bcrypt แม้ไม่พบ user (DUMMY_HASH)
- **Rate limiting** — จำกัด login fail 5 ครั้ง / 15 นาที / IP
- **2FA mandatory** — ทุก user ต้องตั้งค่า TOTP ก่อนใช้งานครั้งแรก
- **HIBP check** — ตรวจสอบ password กับฐานข้อมูล Have I Been Pwned

---

## Authorization Design

### Roles
| Role | สิทธิ์ |
|------|--------|
| System Admin | จัดการ HR, ดู users ทั้งหมด, ดู audit log ทั้งหมด |
| HR Officer | สร้าง/จัดการ Employee, จัดการ learning materials, ดู log ของ HR |
| Employee | ดูตารางงาน, ทำงาน, ดู learning materials, ดู log ตัวเอง |
| Supervisor (sub-role) | สิทธิ Employee + สร้าง task, จัดการ schedule |

### JWT Flow

```mermaid
flowchart LR
    A[Request] --> B[verifyToken middleware]
    B -->|invalid/expired| C[401 Unauthorized]
    B -->|valid| D[role middleware]
    D -->|wrong role| E[403 Forbidden]
    D -->|correct role| F[Controller]
```

### Access Control
- **คนละ Table:** Admin เห็น AuditLog ทุกคน, HR จัดการ LearningMaterial, Employee เห็น Task/Schedule ตัวเอง
- **Table เดียวกัน สิทธิต่างกัน:** User table — Admin เห็นทุก user, Employee เห็นเฉพาะข้อมูลตัวเอง

---

## Security Measures (Mapping กับ OWASP Top 10)

| OWASP | ชื่อ | มาตรการ |
|-------|------|---------|
| A01 | Broken Access Control | JWT verify ทุก route, role middleware backend, frontend route guard |
| A02 | Cryptographic Failures | bcrypt hash, HTTPS (Let's Encrypt), ไม่เก็บ plaintext |
| A03 | Injection | Mongoose ORM ป้องกัน NoSQL injection, typeof check ป้องกัน operator injection |
| A04 | Insecure Design | 2FA mandatory, rate limiting, tempToken อายุสั้น |
| A05 | Security Misconfiguration | CORS จำกัด origin, `app.disable('x-powered-by')`, .env ไม่ขึ้น Git |
| A07 | Identification & Auth Failures | Rate limit login, 2FA, bcrypt, timing attack prevention |
| A09 | Logging & Monitoring | AuditLog บันทึกทุก action พร้อม user_id และ timestamp |
| A10 | SSRF | ไม่มี user-controlled URL requests, document_url validate http/https เท่านั้น |

---

## Bonus Features
- ✅ **2FA (TOTP)** — Google Authenticator compatible
- ✅ **CSRF Protection** — ใช้ `csrf-csrf` Double Submit Cookie pattern: Backend ออก CSRF token ผ่าน `/api/csrf-token`, Frontend แนบใน header `x-csrf-token` ทุก mutating request (POST/PUT/PATCH/DELETE)
- ✅ **Refresh Token** — Access Token อายุ 15 นาที, Refresh Token อายุ 7 วัน เก็บใน HttpOnly Cookie, rotate ทุกครั้งที่ใช้

---

## Deployment

### Prerequisites
- Docker & Docker Compose
- Domain name ที่ชี้มาที่ server IP
- SSL certificate จาก Let's Encrypt

### Setup SSL
```bash
sudo apt install certbot
sudo certbot certonly --standalone -d your-domain.com
```

### Run
```bash
# สร้าง backend/.env
nano backend/.env

# Start containers
sudo docker compose up -d

# Seed initial data
sudo docker exec fullstack-backend-1 node seed.js
```

### Default Accounts (หลัง seed)
| Role | Email | Password |
|------|-------|----------|
| System Admin | admin@system.com | Password@123 |
| HR Officer | hr1@system.com | Password@123 |
