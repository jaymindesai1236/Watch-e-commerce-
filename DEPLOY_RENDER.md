# Deploy On Render

This repo includes `render.yaml` so Render can create both services:

- `watch-ecommerce-api` (Node backend)
- `watch-ecommerce-web` (Vite static frontend)

## Steps

1. Push latest code to GitHub.
2. In Render, click `New +` -> `Blueprint`.
3. Select this GitHub repository and deploy.
4. After services are created, open `watch-ecommerce-web` and set:
   - `VITE_API_URL=https://<your-backend-service>.onrender.com/api`
   - `VITE_API_ORIGIN=https://<your-backend-service>.onrender.com`
   - `VITE_WHATSAPP_NUMBER=<your-whatsapp-number-with-country-code>`
5. Open `watch-ecommerce-api` and set secret env vars:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `ADMIN_PASSWORD`
   - `DEMO_SELLER_PASSWORD`
   - `DEMO_CUSTOMER_PASSWORD`
6. Redeploy both services after saving environment variables.

## Notes

- Backend health endpoint: `/api/health`
- Frontend routing is handled by rewrite rule to `/index.html`.
