# DhatuBazar - Metal Purchasing & Ordering Platform

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Bilingual (Hindi + English) metal e-commerce platform
- Product catalog with metal types: Steel, Iron, Aluminum, Copper, Brass, Zinc, Lead, Stainless Steel
- Each product has: name (Hindi + English), type, grade, form (sheet/rod/pipe/coil/wire/bar), price per unit (kg/ton/piece), available quantity, specifications, description, images
- Product listing page with filters (by metal type, form, grade)
- Product detail page with specs, pricing, quantity selector
- Shopping cart with add/remove/update quantity
- Order placement form: customer name, phone, address, city, pincode, delivery requirements, payment method (cash on delivery / bank transfer)
- Order confirmation and summary page
- Admin panel (login protected) to:
  - Add/edit/remove products
  - View and manage orders
  - Update order status (Pending, Confirmed, Processing, Shipped, Delivered, Cancelled)
  - Update product prices and stock

### Modify
- Nothing (new project)

### Remove
- Nothing (new project)

## Implementation Plan
1. Use `authorization` component for admin authentication
2. Backend: Metal products store, orders store, cart logic, admin CRUD APIs, order status management
3. Frontend:
   - Public pages: Home/catalog, Product detail, Cart, Checkout form, Order confirmation
   - Admin pages: Login, Dashboard, Product management, Order management
   - Language toggle (Hindi/English)
   - Responsive layout for mobile and desktop
