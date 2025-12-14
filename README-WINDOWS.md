# Rabeya Pharma - Windows Desktop Application

A complete pharmacy management system packaged as a native Windows desktop application.

## 📋 System Requirements

- **Operating System**: Windows 11 (64-bit) or Windows 10 (64-bit)
- **RAM**: Minimum 4GB (8GB recommended)
- **Storage**: 500MB free space
- **Processor**: Dual-core or better

## 🚀 Installation

1. **Download**: Get the installer from the releases or build it yourself
2. **Run Installer**: `Rabeya-Pharma-Setup.exe`
3. **Follow Setup Wizard**: Choose installation directory, create desktop shortcuts
4. **First Launch**: The app will automatically initialize the database

## 🔐 Default Login Credentials

| Role       | Email                          | Password |
|------------|--------------------------------|----------|
| Admin      | admin@rabeya-pharma.com       | password |
| Developer  | developer@rabeya-pharma.com   | password |
| Pharmacist | pharmacist@rabeya-pharma.com  | password |
| Cashier    | cashier@rabeya-pharma.com     | password |

## 🏗 Building from Source

### Prerequisites

- Node.js 18+ (download from nodejs.org)
- Git (for cloning the repository)

### Build Steps

```bash
# Clone repository
git clone https://github.com/your-repo/rabeya-pharma.git
cd rabeya-pharma

# Install dependencies
npm install

# Build Electron app for Windows
npm run electron:build:win

# Find installer in electron-dist/ folder
```

### Alternative Quick Build

```bash
# Single command build
npm run build && npm run electron:build
```

## 📁 Application Structure

After installation:
- **Program Files**: `C:\Program Files\Rabeya Pharma Management\`
- **User Data**: `%APPDATA%\Rabeya Pharma Management\`
- **Database**: `%APPDATA%\Rabeya Pharma Management\data\rabeya-pharma.db`

## 🛠 Features

### Core Functionality
- ✅ Point of Sale (POS) system
- ✅ Inventory management with batches
- ✅ Customer relationship management
- ✅ Sales and purchase tracking
- ✅ Financial reporting
- ✅ Multi-user support with roles

### Technical Features
- 📦 **Self-contained**: No external dependencies required
- 💾 **SQLite database**: Embedded, reliable data storage
- 🚀 **Fast startup**: Optimized for desktop use
- 🔒 **Secure**: Local data, no cloud dependency
- 🎨 **Modern UI**: Professional pharmacy interface
- 📱 **Offline-ready**: Works without internet

## 🔧 Troubleshooting

### App Won't Start
1. Check if antivirus is blocking the app
2. Try running as Administrator
3. Check system requirements
4. Look for error logs in `%APPDATA%\Rabeya Pharma Management\logs\`

### Database Issues
1. Close the application completely
2. Delete the database file: `%APPDATA%\Rabeya Pharma Management\data\rabeya-pharma.db`
3. Restart app - it will recreate database with default data

### Performance Problems
- Close other applications
- Ensure 4GB+ RAM available
- Check disk space (500MB+ required)
- Defragment disk if using mechanical HDD

## 📞 Support

For technical support:
- Check the error logs
- Verify installation integrity
- Contact your system administrator

## 📋 Data Backup

Your data is stored locally. To backup:

1. Close the application
2. Copy `%APPDATA%\Rabeya Pharma Management\data\rabeya-pharma.db`
3. Store the backup file securely

## 🔄 Updates

- The application checks for updates automatically
- Updates are downloaded and installed seamlessly
- No user intervention required (when enabled)

## 🏥 About Rabeya Pharma

A comprehensive pharmacy management solution designed for modern pharmacies with features for inventory tracking, customer management, sales processing, and business analytics.

---

**Version**: 1.0.0
**Built with**: React, Electron, SQLite, Express
**Target**: Windows 11/10 (64-bit)
