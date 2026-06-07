# 🏭 سامانه هوشمند مدیریت انبار هایسنس (WMS)
## Hisense RFID UHF Warehouse Management System

سامانه جامع مدیریت انبار مبتنی بر RFID UHF برای شرکت هایسنس

---

## 📋 پیش‌نیازها

- Docker 24+
- Docker Compose 2+
- حداقل 4GB RAM
- حداقل 20GB فضای دیسک

---

## 🚀 راه‌اندازی سریع

```bash
# ۱. کلون یا اکسترکت پروژه
cd hisense-wms

# ۲. کپی فایل env
cp backend/.env.example backend/.env

# ۳. اجرا با Docker Compose
docker compose up -d --build

# ۴. بررسی وضعیت
docker compose ps
```

سپس باز کنید: **http://localhost**

- نام کاربری: `admin`
- رمز عبور: `Admin@1234`

---

## 🏗️ معماری سیستم

```
┌─────────────────────────────────────────────┐
│              Nginx (Port 80)                │
│         Frontend React/TypeScript           │
└───────────────────┬─────────────────────────┘
                    │ /api/v1  /ws/
┌───────────────────▼─────────────────────────┐
│         FastAPI Backend (Port 8000)          │
│  REST API + WebSocket + RFID Listener        │
└──────┬──────────┬───────────┬───────────────┘
       │          │           │
┌──────▼──┐ ┌────▼────┐ ┌────▼────┐
│PostgreSQL│ │  Redis  │ │RabbitMQ │
│ Port 5432│ │Port 6379│ │Port 5672│
└──────────┘ └─────────┘ └─────────┘
```

---

## 📁 ساختار پروژه

```
hisense-wms/
├── backend/                    # Python FastAPI
│   ├── app/
│   │   ├── api/v1/endpoints/  # REST API endpoints
│   │   ├── core/              # Config, DB, Security, Deps
│   │   ├── models/            # SQLAlchemy models
│   │   ├── schemas/           # Pydantic schemas
│   │   └── services/          # Business logic
│   ├── alembic/               # DB migrations
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/                   # React + TypeScript
│   ├── src/
│   │   ├── pages/             # صفحات اصلی
│   │   ├── components/        # کامپوننت‌های مشترک
│   │   ├── services/          # API calls
│   │   ├── store/             # Zustand state
│   │   └── types/             # TypeScript types
│   ├── Dockerfile
│   └── nginx.conf
└── docker-compose.yml
```

---

## ⚙️ تنظیمات

فایل `backend/.env`:

```env
DATABASE_URL=postgresql+asyncpg://wms_user:wms_password@postgres:5432/wms_db
REDIS_URL=redis://redis:6379/0
SECRET_KEY=your-super-secret-key
ENABLE_IP_FILTER=false
EPC_COMPANY_PREFIX=0614141
```

---

## 📡 اتصال RFID Reader

### TCP Reader
```json
{
  "name": "Gate Reader 1",
  "ip_address": "192.168.1.100",
  "port": 5084,
  "protocol": "tcp",
  "antenna_count": 4,
  "rssi_min": -80,
  "rssi_max": 0,
  "dedup_seconds": 5
}
```

### فرمت داده Reader (JSON)
```json
{
  "epc": "30061414100000000000001A",
  "rssi": -65.5,
  "antenna": 1,
  "timestamp": "2025-01-01T12:00:00Z"
}
```

---

## 🖨️ چاپگر Zebra

- پروتکل: TCP/IP روی پورت 9100
- فرمت: ZPL II
- قابلیت کدنویسی EPC Gen2 روی تگ UHF

---

## 🔐 کاربران و نقش‌ها

| نقش | دسترسی |
|-----|--------|
| Administrator | مدیریت کامل |
| Warehouse Manager | ایجاد و تأیید مجوز، گزارشات |
| Receiving Operator | پذیرش کالا، اسکن، چاپ تگ |
| Shipping Operator | خروج کالا، بارگیری |
| RFID Supervisor | مدیریت Reader و آنتن |
| Security Officer | هشدارها، رویدادهای امنیتی |
| Auditor | مشاهده تمام گزارشات |
| Read Only | مشاهده بدون ویرایش |

---

## 🌐 API Documentation

پس از راه‌اندازی:
- **Swagger UI**: http://localhost:8000/api/v1/docs
- **ReDoc**: http://localhost:8000/api/v1/redoc

---

## 📊 ظرفیت سیستم

| پارامتر | مقدار |
|---------|-------|
| Reader | تا ۱۰۰ دستگاه |
| آنتن | تا ۵۰۰ آنتن |
| کاربر | تا ۱۰۰۰ کاربر |
| EPC | تا ۱۰ میلیون |
| رویداد روزانه | تا ۱۰۰ هزار |

---

## 🐳 دستورات Docker

```bash
# مشاهده لاگ‌ها
docker compose logs -f backend

# ری‌استارت سرویس
docker compose restart backend

# بروزرسانی
docker compose pull && docker compose up -d --build

# توقف
docker compose down

# پاک کردن کامل (حذف داده)
docker compose down -v
```

---

## 📞 پشتیبانی

این سامانه بر اساس RFP شرکت هایسنس توسعه یافته است.
