# E-Commerce Product & Order Management REST API (FSD-MT2)

## Setup Instructions
1. Rename this folder and your GitHub repository to `FSD-MT2_<YourSection>_2500320100347` (e.g., `FSD-MT2_CSE11_2500320100347`).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Update `MONGO_URI` in `.env` if using MongoDB Atlas.
4. Start the server:
   ```bash
   npm start
   ```

## API Endpoints
### Module 1: Products (`/api/products`)
- `POST /api/products` - Add a new product
- `GET /api/products` - Retrieve all products
- `GET /api/products/:id` - Retrieve product by ID
- `PUT /api/products/:id` - Update product details
- `DELETE /api/products/:id` - Delete a product

### Module 2: Shopping Cart (`/api/cart`)
- `POST /api/cart` - Add a product to cart
- `GET /api/cart/:userName` - Retrieve cart items of a user
- `PUT /api/cart/:id` - Update product quantity
- `DELETE /api/cart/:id` - Remove an item from cart

### Module 3: Orders (`/api/orders`)
- `POST /api/orders` - Place a new order
- `GET /api/orders` - Retrieve all orders
- `GET /api/orders/:id` - Retrieve order by ID
- `PUT /api/orders/:id/status` - Update order status (`Shipped` or `Delivered`)
