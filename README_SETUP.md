# Warehouses Web - Frontend Setup

## 📦 Quraşdırma

### 1. Paketləri quraşdırın

```bash
npm install
```

### 2. Environment dəyişənlərini təyin edin

`.env.example` faylını `.env` adı ilə kopyalayın və backend servislərinizin portlarını düzəldin:

```bash
cp .env.example .env
```

`.env` faylında:
```
REACT_APP_WAREHOUSES_API_URL=http://localhost:8080/api
REACT_APP_ORDERS_API_URL=http://localhost:8081/api
```

### 3. Proyekti işə salın

```bash
npm start
```

Proyekt `http://localhost:3000` ünvanında açılacaq.

## 🏗️ Struktur

```
src/
├── components/
│   └── layout/          # Layout komponentləri (Sidebar, Header, MainLayout)
├── pages/               # Səhifə komponentləri
│   ├── Dashboard.jsx
│   ├── Warehouses.jsx
│   ├── Products.jsx
│   ├── Stocks.jsx
│   ├── StockMovements.jsx
│   ├── Orders.jsx
│   ├── Discounts.jsx
│   └── Prices.jsx
├── services/            # API servisləri
│   ├── warehouseService.js
│   ├── productService.js
│   ├── stockService.js
│   ├── stockMovementService.js
│   ├── orderService.js
│   ├── discountService.js
│   └── priceService.js
├── config/              # Konfiqurasiya faylları
│   └── axios.js
└── App.js               # Əsas routing
```

## 🎨 İstifadə olunan Texnologiyalar

- **React 19** - UI framework
- **Chakra UI** - Component library
- **React Router** - Routing
- **Axios** - HTTP client
- **React Icons** - Icon library

## 📝 Qeydlər

- Backend API-lər hazır olana qədər mock data istifadə olunur
- Bütün API çağırışları `services/` qovluğunda təşkil olunub
- Layout komponentləri `components/layout/` qovluğundadır
- Səhifələr `pages/` qovluğundadır

## 🔧 Backend API Endpoint-ləri

Backend-də aşağıdakı endpoint-lərin olması gözlənilir:

### Warehouses Management Service (Port 8080)
- `GET /api/warehouses` - Bütün anbarlar
- `GET /api/warehouses/{id}` - Anbar detalları
- `POST /api/warehouses` - Yeni anbar
- `PUT /api/warehouses/{id}` - Anbarı yenilə
- `DELETE /api/warehouses/{id}` - Anbarı sil

### Orders Service (Port 8081)
- `GET /api/orders` - Bütün sifarişlər
- `GET /api/orders/{id}` - Sifariş detalları
- `POST /api/orders` - Yeni sifariş
- `PUT /api/orders/{id}` - Sifarişi yenilə

Və s. (Tam siyahı üçün `services/` qovluğuna baxın)
