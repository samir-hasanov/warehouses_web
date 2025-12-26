# Gateway İnteqrasiyası

## ✅ Tamamlanan Dəyişikliklər

Frontend artıq Gateway servisi vasitəsilə mikroservislərə müraciət edir.

### Dəyişikliklər:

1. **axios.js** - Gateway API instance əlavə edildi
2. **Bütün service faylları** - Gateway API istifadə edəcək şəkildə yeniləndi:
   - `brandService.js` ✅
   - `categoryService.js` ✅
   - `productService.js` ✅
   - `warehouseService.js` ✅
   - `stockService.js` ✅
   - `stockMovementService.js` ✅

3. **Warehouses.jsx** - Mock data silindi, real API çağırışları aktivləşdirildi ✅

## 🔧 Konfiqurasiya

### Environment Variables

`.env` faylı yaradın və aşağıdakı dəyişənləri təyin edin:

```env
REACT_APP_GATEWAY_URL=http://localhost:8085
```

Və ya `package.json`-da script əlavə edin:

```json
"scripts": {
  "start": "REACT_APP_GATEWAY_URL=http://localhost:8085 react-scripts start"
}
```

### Default Dəyərlər

Əgər environment variable təyin edilməyibsə, default olaraq `http://localhost:8085` istifadə olunur.

## 📡 API Endpoint-ləri

Bütün sorğular Gateway vasitəsilə gedir:

- **Brands**: `GET/POST/PUT/DELETE /api/1.1/brands`
- **Categories**: `GET/POST/PUT/DELETE /api/1.1/categories`
- **Products**: `GET/POST/PUT/DELETE /api/1.1/products`
- **Warehouses**: `GET/POST/PUT/DELETE /api/1.1/warehouses`
- **Stocks**: `GET/PUT /api/1.1/stocks`
- **Stock Movements**: `GET/POST/PUT /api/1.1/stock-movements`

## 🚀 İstifadə

1. Gateway servisini işə salın (port 8085)
2. Frontend-i işə salın:
   ```bash
   npm start
   ```
3. Bütün API çağırışları avtomatik olaraq Gateway vasitəsilə gedəcək

## ⚠️ Qeydlər

- Order, Discount və Price service-ləri hələlik köhnə API istifadə edir (Gateway-də order controller yoxdur)
- Gateway-də Product və Warehouse controller-ləri boşdur, amma endpoint-lər mövcuddur
- Gələcəkdə bu controller-ləri də tamamlamaq lazımdır

## 🔍 Test

Gateway əlaqəsini yoxlamaq üçün:

1. Browser Developer Tools → Network tab
2. Frontend-də hər hansı bir əməliyyat edin (məsələn, brend əlavə edin)
3. Network tab-da sorğuların `http://localhost:8085` ünvanına getdiyini yoxlayın
