# 🛍️ Sarana.shop — Backend API

Node.js + Express + MongoDB дээр бүтсэн бүрэн backend.

---

## 📦 Суулгах

```bash
# 1. Хавтас руу орох
cd sarana-backend

# 2. Package суулгах
npm install

# 3. .env файл үүсгэх
cp .env.example .env
# .env файлыг нээж утгуудыг бөглөх

# 4. Эхлүүлэх (development)
npm run dev

# 5. Эхлүүлэх (production)
npm start
```

---

## ⚙️ .env тохиргоо

| Key | Тайлбар |
|-----|---------|
| `MONGO_URI` | MongoDB холболтын URL |
| `JWT_SECRET` | Нууц түлхүүр (урт, санамсаргүй тэмдэгт) |
| `QPAY_USERNAME` | QPay мерчант нэр |
| `QPAY_PASSWORD` | QPay нууц үг |
| `QPAY_INVOICE_CODE` | QPay invoice код |
| `FRONTEND_URL` | Frontend URL (CORS) |

---

## 🗺️ API Endpoints

### Auth
| Method | URL | Тайлбар |
|--------|-----|---------|
| POST | `/api/auth/register` | Бүртгүүлэх |
| POST | `/api/auth/login` | Нэвтрэх |
| GET | `/api/auth/me` | Өөрийн мэдээлэл |
| PUT | `/api/auth/update-password` | Нууц үг солих |

### Бараа
| Method | URL | Тайлбар |
|--------|-----|---------|
| GET | `/api/products` | Бүх бараа (filter, search, pagination) |
| GET | `/api/products/:id` | Нэг бараа |
| POST | `/api/products` | Бараа нэмэх (seller) |
| PUT | `/api/products/:id` | Бараа засах |
| DELETE | `/api/products/:id` | Бараа устгах |
| POST | `/api/products/:id/review` | Үнэлгээ өгөх |

### Захиалга
| Method | URL | Тайлбар |
|--------|-----|---------|
| GET | `/api/orders` | Захиалгууд |
| GET | `/api/orders/:id` | Нэг захиалга |
| POST | `/api/orders` | Захиалга үүсгэх |
| PUT | `/api/orders/:id/status` | Статус солих |
| PUT | `/api/orders/:id/assign-driver` | Жолооч томилох |

### Дэлгүүр
| Method | URL | Тайлбар |
|--------|-----|---------|
| GET | `/api/stores` | Бүх дэлгүүр |
| GET | `/api/stores/:slug` | Нэг дэлгүүр |
| POST | `/api/stores` | Дэлгүүр нээх |
| PUT | `/api/stores/:id` | Дэлгүүр засах |
| GET | `/api/stores/:id/stats` | Статистик |

### Төлбөр
| Method | URL | Тайлбар |
|--------|-----|---------|
| POST | `/api/payment/qpay/create` | QPay invoice үүсгэх |
| POST | `/api/payment/qpay/callback` | QPay callback |
| GET | `/api/payment/qpay/check/:orderId` | Төлбөр шалгах |

---

## 👤 Хэрэглэгчийн роль

| Роль | Эрх |
|------|-----|
| `buyer` | Бараа харах, захиалах |
| `seller` | Дэлгүүр, бараа удирдах |
| `delivery` | Захиалга хүргэх |
| `admin` | Бүгдийг удирдах |

---

## 🏗️ Архитектур

```
sarana-backend/
├── config/
│   └── db.js           ← MongoDB холболт
├── middleware/
│   └── auth.js         ← JWT + роль шалгах
├── models/
│   ├── User.js         ← Хэрэглэгч
│   ├── Store.js        ← Дэлгүүр
│   ├── Product.js      ← Бараа
│   └── Order.js        ← Захиалга
├── routes/
│   ├── auth.js         ← Нэвтрэлт
│   ├── products.js     ← Бараа
│   ├── orders.js       ← Захиалга
│   ├── stores.js       ← Дэлгүүр
│   └── payment.js      ← QPay
├── .env.example
├── package.json
└── server.js           ← Үндсэн файл
```

---

## 🚀 Хостинг (Дараа шийдэх)

**Render.com (үнэгүй):**
1. GitHub-д оруулах
2. Render.com → New Web Service
3. Environment variables тохируулах

**Railway.app (үнэгүй):**
1. `railway login`
2. `railway up`

**VPS:**
1. `pm2 start server.js`
