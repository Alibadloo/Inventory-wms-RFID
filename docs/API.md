# مستندات API سامانه WMS هایسنس

## احراز هویت

### ورود
`POST /api/v1/auth/login`
```
Content-Type: application/x-www-form-urlencoded
username=admin&password=Admin@1234
```
**پاسخ:**
```json
{
  "access_token": "eyJ...",
  "refresh_token": "eyJ...",
  "token_type": "bearer",
  "user": { "id": "...", "username": "admin", "role": "administrator" }
}
```

### تمدید توکن
`POST /api/v1/auth/refresh`
```json
{ "refresh_token": "eyJ..." }
```

---

## انبارها

| متد | آدرس | توضیح |
|-----|------|-------|
| GET | /api/v1/warehouses/ | لیست انبارها |
| POST | /api/v1/warehouses/ | ایجاد انبار |
| GET | /api/v1/warehouses/{id} | مشاهده انبار |
| PUT | /api/v1/warehouses/{id} | ویرایش انبار |
| GET | /api/v1/warehouses/{id}/zones | لیست نواحی |
| POST | /api/v1/warehouses/{id}/zones | ایجاد ناحیه |

---

## RFID Readerها

| متد | آدرس | توضیح |
|-----|------|-------|
| GET | /api/v1/rfid/readers/ | لیست Readerها |
| POST | /api/v1/rfid/readers/ | افزودن Reader |
| PUT | /api/v1/rfid/readers/{id} | ویرایش Reader |
| DELETE | /api/v1/rfid/readers/{id} | حذف Reader |
| GET | /api/v1/rfid/tags/ | لیست تگ‌ها |
| GET | /api/v1/rfid/tags/{epc}/history | تاریخچه تگ |
| GET | /api/v1/rfid/events/ | رویدادهای RFID |

---

## مجوزهای ورود

| متد | آدرس | توضیح |
|-----|------|-------|
| GET | /api/v1/permits/inbound/ | لیست مجوزها |
| POST | /api/v1/permits/inbound/ | ایجاد مجوز |
| GET | /api/v1/permits/inbound/{id} | مشاهده مجوز |
| PUT | /api/v1/permits/inbound/{id}/status | تغییر وضعیت |
| POST | /api/v1/permits/inbound/{id}/scan | اسکن کالا |

**وضعیت‌ها:** `draft` → `pending` → `approved` → `in_progress` → `completed` | `cancelled`

---

## WebSocket

### رویدادهای RFID لحظه‌ای
```
ws://server/api/v1/ws/rfid
```
**پیام دریافتی:**
```json
{
  "epc": "30061414100000000000001A",
  "reader_id": "uuid",
  "antenna": 1,
  "rssi": -65.5,
  "timestamp": "2025-01-01T12:00:00Z"
}
```

### داشبورد
```
ws://server/api/v1/ws/dashboard
```

---

## فایل گمرکی

### تحلیل فایل
`POST /api/v1/customs/analyze`
- `Content-Type: multipart/form-data`
- فیلد: `file` (xlsx/xls/csv)

**پاسخ:**
```json
{
  "total_rows": 100,
  "total_columns": 8,
  "columns": [
    {
      "original_name": "Product Name",
      "detected_type": "text",
      "sample_values": ["TV 55 inch", "Refrigerator"],
      "suggested_field": "product_name",
      "is_complete": true,
      "null_count": 0
    }
  ],
  "system_fields": [...],
  "preview": [...]
}
```

### ورود داده
`POST /api/v1/customs/import`
- `file`: فایل اکسل
- `mapping_json`: `{"Product Name": "product_name", "Qty": "quantity"}`

---

## چاپ RFID

### چاپ لیبل
`POST /api/v1/printers/print`
```json
{
  "printer_id": "uuid",
  "epc": "30061414100000000000001A",
  "label_data": {
    "product_name": "TV 55 inch",
    "model": "55A7H",
    "serial": "SN123456",
    "barcode": "6941843210001",
    "permit_number": "IN-20250101-ABCD1234",
    "qr_code": true,
    "qr_data": "30061414100000000000001A"
  }
}
```
