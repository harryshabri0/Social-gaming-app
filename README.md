# 🎴 ManCard - Social Respect Points Platform

<div align="center">

![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7.2-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-12.7-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![TailwindCSS](https://img.shields.io/badge/Tailwind-4.1-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

**Platform sosial untuk berbagi Respect Points dengan teman-temanmu! 🚀**

[Demo](#demo) • [Fitur](#-fitur) • [Instalasi](#-instalasi) • [Teknologi](#-teknologi-stack)

</div>

---

## 📖 Tentang

**ManCard** adalah platform sosial gamifikasi di mana pengguna dapat mengirim dan menerima "Respect Points" dengan teman-teman mereka. Aplikasi ini memiliki sistem membership tier, real-time notifications, dan admin dashboard yang lengkap untuk monitoring aktivitas pengguna.

## ✨ Fitur

### 👤 User Features
- **🔐 Authentication** - Login/Register dengan Firebase Auth
- **📊 Dashboard** - Lihat statistik dan aktivitas terbaru
- **👥 Social System** - Cari teman, kirim friend request, dan kelola pertemanan
- **⭐ Respect Points** - Kirim dan terima Respect Points ke teman
- **💎 Membership Tiers** - Free, Silver, Gold dengan benefit berbeda
- **🔔 Real-time Notifications** - Notifikasi langsung untuk setiap aktivitas
- **👤 Profile Management** - Edit profil dan atur preferensi

### 🛡️ Admin Features
- **📈 System Overview** - Statistik total users, transaksi, dan premium users
- **🗺️ Radar Map** - Visualisasi lokasi pengguna interaktif dengan Leaflet
- **📡 Live Activity Feed** - Monitor aktivitas real-time
- **🎫 Ticket Hub** - Manajemen tiket dan laporan pengguna
- **👔 User Manager** - Kelola semua pengguna
- **⚖️ Balance Control** - Kontrol saldo dan Respect Points
- **📢 Global Notifications** - Kirim notifikasi ke semua pengguna
- **🔍 Moderation Table** - Review dan moderasi aktivitas

## 🚀 Instalasi

### Prerequisites
- Node.js 18+ 
- npm atau yarn
- Firebase Project

### Setup

1. **Clone repository**
   ```bash
   git clone https://github.com/harryshabri0/Social-gaming-app.git
   cd Social-gaming-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Konfigurasi Firebase**
   
   Buat file `.env` di root project:
   ```env
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```

4. **Jalankan development server**
   ```bash
   npm run dev
   ```

5. **Build untuk production**
   ```bash
   npm run build
   ```

## 🛠️ Teknologi Stack

| Category | Technology |
|----------|------------|
| **Frontend** | React 19, Vite 7 |
| **Styling** | TailwindCSS 4, Framer Motion |
| **Backend** | Firebase (Auth, Firestore, Storage) |
| **Maps** | Leaflet, React-Leaflet |
| **Icons** | Lucide React |
| **Notifications** | React Hot Toast |
| **Routing** | React Router DOM 7 |

## 📁 Struktur Project

```
man-card-app/
├── src/
│   ├── components/
│   │   ├── admin/           # Admin dashboard components
│   │   │   ├── monitoring/  # Real-time monitoring
│   │   │   ├── AdminSidebar.jsx
│   │   │   ├── AdminStats.jsx
│   │   │   └── ...
│   │   ├── auth/            # Authentication components
│   │   ├── dashboard/       # User dashboard components
│   │   ├── layout/          # Layout components
│   │   ├── membership/      # Membership tier components
│   │   ├── social/          # Social features components
│   │   └── ui/              # Reusable UI components
│   ├── context/             # React Context providers
│   ├── hooks/               # Custom React hooks
│   ├── lib/                 # Firebase configuration
│   ├── pages/               # Main page components
│   │   ├── AdminDashboard.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Settings.jsx
│   │   ├── Social.jsx
│   │   ├── UserProfile.jsx
│   │   └── Auth/
│   └── main.jsx
├── public/
├── .env                     # Environment variables (not tracked)
├── package.json
└── vite.config.js
```

## 📜 Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

## 🔒 Environment Variables

| Variable | Description |
|----------|-------------|
| `VITE_FIREBASE_API_KEY` | Firebase API Key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase Auth Domain |
| `VITE_FIREBASE_PROJECT_ID` | Firebase Project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase Storage Bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase Messaging Sender ID |
| `VITE_FIREBASE_APP_ID` | Firebase App ID |

## 👥 Kontribusi

Kontribusi selalu welcome! Silakan buat issue atau pull request.

## 📄 Lisensi

Project ini dibuat untuk keperluan personal dan pembelajaran.

---

<div align="center">

**Made with ❤️ by Harry Shabri**

</div>
