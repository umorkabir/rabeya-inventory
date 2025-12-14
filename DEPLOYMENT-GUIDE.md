# 🏥 Rabeya Pharma - Web Deployment Guide

## 🌐 Deployment Options Overview

### Option 1: Full-Stack Deployment (Recommended)
- **Frontend**: Static site hosting
- **Backend**: Node.js server with MySQL
- **Database**: MySQL cloud database

### Option 2: Serverless Deployment
- **Frontend**: Vercel/Netlify (free tier)
- **Backend**: Vercel Serverless Functions
- **Database**: PlanetScale (MySQL-compatible)

### Option 3: Traditional Hosting
- **Frontend + Backend**: Single VPS server
- **Database**: Local MySQL server

---

## 🚀 Quick Deploy (Option 2 - Recommended)

### Prerequisites
- GitHub account
- Vercel account (free)

### Step 1: Prepare Repository
```bash
# Clone/create your repository
git init
git add .
git commit -m "Initial pharmacy system"
git remote add origin https://github.com/yourusername/rabeya-pharma.git
git push -u origin main
```

### Step 2: Deploy to Vercel
```bash
# Install Vercel CLI
npm i -g vercel

# Login and deploy
vercel login
vercel --prod
```

### Step 3: Configure Database
- Create PlanetScale database (free tier)
- Update Vercel environment variables:
  - `DB_HOST`: your-planetscale-host
  - `DB_USER`: your-db-user
  - `DB_PASSWORD`: your-db-password
  - `DB_NAME`: your-database-name

### Step 4: Import Schema
```bash
# Connect to PlanetScale and run schema.sql
mysql -h your-planetscale-host -u user -p < db/schema.sql
```

---

## 📋 Detailed Deployment Guides

### 🔹 Option 1: DigitalOcean/VPS

**Frontend + Backend on Single Server**

```bash
# 1. Server Setup
sudo apt update
sudo apt install nodejs npm mysql-server nginx

# 2. Database Setup
sudo mysql_secure_installation
mysql -u root -p
> CREATE DATABASE rabeya_pharma_db;
> CREATE USER 'pharma'@'localhost' IDENTIFIED BY 'secure_password';
> GRANT ALL ON rabeya_pharma_db.* TO 'pharma'@'localhost';
> FLUSH PRIVILEGES;

# 3. Import Schema
mysql -u pharma -p rabeya_pharma_db < db/schema.sql

# 4. Configure Environment
cp .env.example .env
# Edit .env with your database credentials

# 5. Build and Start
npm install --production=false
npm run build
npm run start

# 6. Nginx Configuration
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /api {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### 🔹 Option 2: Vercel + PlanetScale

**Serverless Production Setup**

1. **Create PlanetScale Database:**
   - Visit planetscale.com → Create database
   - Copy connection details

2. **Deploy Backend (Vercel Functions):**
   ```bash
   vercel --prod
   # Add environment variables in Vercel dashboard or vercel env add
   DB_HOST=your-planetscale-host
   DB_USER=your-db-user
   DB_PASSWORD=your-password
   DB_NAME=rabeya-pharma
   ```

3. **Deploy Frontend:**
   - Vercel automatically deploys frontend from the same repo
   - Frontend builds from `dist/` directory

4. **Database Initialization:**
   - Use PlanetScale dashboard to run `schema.sql`

### 🔹 Option 3: Netlify + Railway

**Alternative Serverless Stack**

1. **Railway (Database):**
   - Create MySQL database on Railway.app
   - Copy DATABASE_URL

2. **Netlify (Frontend):**
   ```bash
   # Install Netlify CLI
   npm i -g netlify-cli

   # Deploy
   netlify login
   netlify init
   netlify deploy --prod --dir=dist
   ```

3. **Backend Functions (Optional):**
   - Netlify supports serverless functions too

---

## 🛠 Post-Deployment Setup

### Database Population
```sql
-- Login as admin and create data through UI, OR:
INSERT INTO stores (id, name) VALUES ('store-1', 'Main Pharmacy');
-- Add more default data as needed
```

### SSL Certificate (HTTPS)
```bash
# Let's Encrypt for VPS
sudo apt install certbot
sudo certbot --nginx -d your-domain.com
```

### Backup Strategy
```bash
# MySQL backup
mysqldump -u user -p rabeya_pharma_db > backup.sql

# Scheduled backups
crontab -e
# Add: 0 2 * * * mysqldump -u user -p db > /backups/daily.sql
```

---

## 🚨 Essential Environment Variables

```bash
# Required
NODE_ENV=production
USE_BACKEND=true
DB_HOST=your-mysql-host
DB_USER=your-db-user
DB_PASSWORD=your-password
DB_NAME=rabeya_pharma_db

# Optional
GEMINI_API_KEY=your-ai-key
SMTP_HOST=smtp.gmail.com
SMTP_USER=your-email@gmail.com
```

---

## 🧪 Testing Your Deployment

### Health Checks
```bash
# Frontend
curl https://your-domain.com/

# Backend API
curl https://your-domain.com/api/all-data

# Database connection
mysql -h host -u user -p -e "SHOW DATABASES;"
```

### User Testing
1. Visit your deployed site
2. Login with admin credentials
3. Test basic operations:
   - Add a product
   - Create customer
   - Process a sale

---

## 💡 Production Optimization

### Performance
- Enable gzip compression
- Set up CDN (Cloudflare free tier)
- Optimize images and bundles

### Security
- Enable HTTPS
- Set secure headers (CSP, HSTS)
- Regularly update dependencies
- Use strong passwords

### Monitoring
- Set up uptime monitoring
- Log analysis
- Database performance monitoring

---

## 🎯 Quick Commands Reference

```bash
# Development
npm run dev          # Web app on :8080
npm run start        # Backend API on :3001

# Production
npm run build        # Create production build
npm run prod         # Start production server

# Deployment
npm run deploy:vercel    # Deploy to Vercel
npm run deploy:netlify   # Deploy to Netlify

# Database
mysql -u user -p db_name < db/schema.sql
```

---

## 📞 Support & Troubleshooting

**Common Issues:**

1. **"Connection refused"**
   - Check database host/port
   - Verify firewall settings

2. **"Build failed"**
   - Clear build cache: `rm -rf dist node_modules`
   - Reinstall: `npm install`

3. **"Database doesn't exist"**
   - Import schema.sql into your MySQL database

**Next Steps:**
- Set up automated backups
- Configure domain and SSL
- Add monitoring and alerts
- Scale according to usage

🎊 **Your pharmacy system is now ready for web deployment!** 🚀
