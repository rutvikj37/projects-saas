# Projects SaaS — Final Year Projects Landing Page

Production landing page with a 30-project catalog, technology stack filter, project details modal, and Razorpay ₹11 consultation booking flow.

## Files

- `index.html`, `styles.css`, `app.js` — Responsive landing page & Razorpay Checkout integration
- `config.js` — Brand name, logo, WhatsApp number, package prices, and testimonials
- `catalog-data.js` — 30 projects across Business Software & CRM, Web & Mobile Apps, and AI & Machine Learning
- `api/bootstrap.php`, `api/create-order.php`, `api/verify-payment.php` — Server-side ₹11 Razorpay order creation & HMAC-SHA256 payment verification
- `api/.env.example` — Environment template (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`)
- `deploy/nginx-projects.techxsolutions.io.conf` — Nginx virtual host for `projects.techxsolutions.io`
- `Main.dc.html`, `support.js`, `vendor/` — Original design reference mockup

## Local Setup

1. Copy `api/.env.example` to `api/.env` and set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
2. Ensure `data/bookings.json` exists and is writable by the web server (`www-data`).
3. Serve via Apache or PHP (`php -S 127.0.0.1:8080`).

## Deploy to `projects.techxsolutions.io` (Ubuntu + Nginx + PHP-FPM)

```bash
# 1. Clone repo on the server
sudo git clone https://github.com/rutvikj37/projects-saas.git /var/www/projects-saas
cd /var/www/projects-saas

# 2. Configure Razorpay credentials & writable data directory
sudo cp api/.env.example api/.env
sudo nano api/.env   # Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET
sudo mkdir -p data
echo '{}' | sudo tee data/bookings.json > /dev/null
sudo chown -R www-data:www-data data api/.env
sudo chmod 640 api/.env

# 3. Install PHP + Nginx config & issue SSL certificate
sudo apt update && sudo apt install -y nginx php-fpm certbot python3-certbot-nginx
sudo cp deploy/nginx-projects.techxsolutions.io.conf /etc/nginx/sites-available/projects.techxsolutions.io
sudo ln -sf /etc/nginx/sites-available/projects.techxsolutions.io /etc/nginx/sites-enabled/projects.techxsolutions.io
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d projects.techxsolutions.io
```
