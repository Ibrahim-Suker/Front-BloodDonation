<div align="center">

<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=C8102E&height=200&section=header&text=DamPlus&fontSize=80&fontFamily=Syne&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Blood%20Donation%20Management%20System&descAlignY=60&descSize=20&descColor=ffaaaa" />

<br/>

<a href="#">
  <img src="https://readme-typing-svg.demolab.com?font=Syne&weight=800&size=28&duration=3000&pause=1000&color=C8102E&center=true&vCenter=true&multiline=true&width=700&height=80&lines=🩸+Connecting+Donors+with+Those+in+Need;Real-time+Notifications+%7C+Interactive+Maps+%7C+Full+Admin+Control" alt="Typing SVG" />
</a>

<br/><br/>

<p align="center">
  <img src="https://img.shields.io/badge/React-18.x-61DAFB?style=for-the-badge&logo=react&logoColor=white&labelColor=0a0a0f" />
  <img src="https://img.shields.io/badge/Vite-5.x-646CFF?style=for-the-badge&logo=vite&logoColor=white&labelColor=0a0a0f" />
  <img src="https://img.shields.io/badge/ASP.NET_Core-9.0-512BD4?style=for-the-badge&logo=dotnet&logoColor=white&labelColor=0a0a0f" />
  <img src="https://img.shields.io/badge/SQL_Server-2022-CC2927?style=for-the-badge&logo=microsoftsqlserver&logoColor=white&labelColor=0a0a0f" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/JWT-Secured-C8102E?style=for-the-badge&logo=jsonwebtokens&logoColor=white&labelColor=0a0a0f" />
  <img src="https://img.shields.io/badge/Leaflet-Maps-199900?style=for-the-badge&logo=leaflet&logoColor=white&labelColor=0a0a0f" />
  <img src="https://img.shields.io/badge/Status-Production_Ready-22C55E?style=for-the-badge&labelColor=0a0a0f" />
  <img src="https://img.shields.io/badge/Graduation_Project-2025-C8102E?style=for-the-badge&labelColor=0a0a0f" />
</p>

<br/>

<p align="center">
  <a href="#-overview"><img src="https://img.shields.io/badge/Overview-→-C8102E?style=flat-square&labelColor=1a1a28" /></a>
  <a href="#-features"><img src="https://img.shields.io/badge/Features-→-C8102E?style=flat-square&labelColor=1a1a28" /></a>
  <a href="#-getting-started"><img src="https://img.shields.io/badge/Getting_Started-→-C8102E?style=flat-square&labelColor=1a1a28" /></a>
  <a href="#-api-reference"><img src="https://img.shields.io/badge/API_Reference-→-C8102E?style=flat-square&labelColor=1a1a28" /></a>
  <a href="#-tech-stack"><img src="https://img.shields.io/badge/Tech_Stack-→-C8102E?style=flat-square&labelColor=1a1a28" /></a>
</p>

</div>

<br/>

---

## 🩸 Overview

**DamPlus** is a full-stack blood donation management platform that bridges the gap between blood donors and recipients. Built with a modern React frontend and a robust ASP.NET Core backend, it delivers real-time notifications, interactive maps, and comprehensive administrative control — all wrapped in a sleek dark UI.

> **"Every 2 seconds, someone needs blood. Your donation takes only 8 minutes."**

<br/>

<div align="center">

| Role | Capabilities |
|------|-------------|
| 🩸 **Donor** | Register donations · Track history · Receive urgent alerts by blood type |
| 🏥 **Receiver** | Submit urgent requests · Track request status · Instant notifications |
| ⚡ **Admin** | Full system control · User management · Analytics dashboard |

</div>

<br/>

---

## ✨ Features

<table>
<tr>
<td valign="top" width="50%">

### 🎨 Frontend
- ⚡ **React 18 + Vite** — Lightning-fast HMR & builds
- 🌑 **Dark UI Design** — Professional blood-red theme
- 📱 **Fully Responsive** — Mobile-first across all screens
- 🗺️ **Interactive Maps** — Leaflet-powered campaign locator
- 🔔 **Real-time Alerts** — Instant blood type notifications
- 🎮 **Educational Games** — Gamified blood donation learning
- 🧬 **Blood Type Guide** — Interactive compatibility table
- 🔐 **Role-based Routing** — Protected pages per user role

</td>
<td valign="top" width="50%">

### 🔧 Backend
- 🏗️ **ASP.NET Core 9** — High-performance REST API
- 🔐 **JWT + ASP.NET Identity** — Secure auth with role claims
- 🗄️ **SQL Server + EF Core** — Code-first with migrations
- 📤 **Image Upload API** — Validated file uploads (max 5MB)
- 📣 **Smart Notifications** — Target by role, user, or blood type
- 📊 **Admin Dashboard API** — Rich statistics endpoint
- 📖 **Scalar UI** — Interactive API documentation
- 🛡️ **CORS Configured** — Secure cross-origin setup

</td>
</tr>
</table>

<br/>

---

## 🚀 Getting Started

### Prerequisites

```
Node.js  >= 18.0
.NET SDK >= 9.0
SQL Server (local or remote)
```

<br/>

### 🔧 Backend Setup

```bash
# 1. Clone the repository
git clone https://github.com/your-username/damplus-backend.git
cd damplus-backend
```

```jsonc
// 2. Configure appsettings.json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=.;Database=BloodDonationDB;Trusted_Connection=True;TrustServerCertificate=True;"
  },
  "JwtSettings": {
    "SecretKey": "your-super-secret-key-here",
    "Issuer": "DamPlus",
    "Audience": "DamPlusUsers"
  }
}
```

```bash
# 3. Apply database migrations
dotnet ef database update

# 4. Run the server
dotnet run
```

```
✅ API running at:   https://localhost:7085
📖 API docs at:      https://localhost:7085/scalar/v1
```

<br/>

### 🎨 Frontend Setup

```bash
# 1. Clone the repository
git clone https://github.com/your-username/damplus-frontend.git
cd damplus-frontend

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env
```

```env
# .env
VITE_API_URL=https://localhost:7085
```

```bash
# 4. Start development server
npm run dev
```

```
✅ App running at:   http://localhost:5173
```

<br/>

---

## 📁 Project Structure

```
src/
│
├── 📄 App.jsx                        # Root — Routes + Layout + Sidebar state
├── 📄 index.css                      # Global styles + CSS variables
│
├── 📁 context/
│   └── AuthContext.jsx               # JWT decode · user state · enums
│
├── 📁 services/
│   └── api.js                        # Axios instance · auth interceptor · 401 handler
│
├── 📁 components/
│   ├── Topbar.jsx                    # Fixed navigation bar
│   ├── Sidebar.jsx                   # Collapsible side navigation
│   └── CampaignMap.jsx               # Interactive Leaflet map
│
└── 📁 pages/
    │
    ├── Home.jsx                      # Landing page with live stats
    ├── Login.jsx                     # JWT authentication
    ├── Register.jsx                  # 2-step registration form
    ├── ForgotPassword.jsx            # Password reset flow
    ├── ResetPassword.jsx             # Token-based reset
    ├── Campaigns.jsx                 # Active campaigns + map
    ├── Blog.jsx                      # Medical blog listing
    ├── BlogPost.jsx                  # Post detail + comments
    ├── Profile.jsx                   # Edit profile + photo upload
    ├── Games.jsx                     # 5 educational mini-games
    ├── BloodDonationInfo.jsx         # Donation guide (static)
    ├── PlasmaInfo.jsx                # Plasma guide + comparison
    ├── BloodTypesGuide.jsx           # Interactive compatibility table
    │
    ├── 📁 donor/
    │   ├── _shared.jsx               # Shared hooks, components, CSS
    │   ├── DonorDash.jsx             # Dashboard + chart + notifications
    │   ├── DonorDonate.jsx           # New donation form
    │   ├── DonorHistory.jsx          # Donation history + filters
    │   └── DonorNotifs.jsx           # Notifications + mark as read
    │
    ├── 📁 receiver/
    │   ├── ReceiverDash.jsx          # Dashboard + requests overview
    │   ├── ReceiverRequest.jsx       # Submit new blood request
    │   ├── ReceiverRequests.jsx      # All requests + status filter
    │   └── ReceiverNotifs.jsx        # Notifications management
    │
    └── 📁 admin/
        ├── _shared.jsx               # Admin endpoints + shared utils
        ├── AdminDash.jsx             # System statistics + charts
        ├── AdminUsers.jsx            # User management (CRUD + roles)
        ├── AdminDonations.jsx        # Approve / Reject donations
        ├── AdminRequests.jsx         # Update request status
        ├── AdminCampaigns.jsx        # Campaign CRUD + map picker
        ├── AdminBlog.jsx             # Blog post management
        ├── AdminComments.jsx         # Comment moderation
        ├── AdminNotifGlobal.jsx      # Broadcast to all users
        ├── AdminNotifUser.jsx        # Send to specific user
        └── AdminNotifBlood.jsx       # Notify by blood type
```

<br/>

---

## 🔗 API Reference

<details>
<summary><b>🔐 Authentication</b></summary>
<br/>

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/auth/login` | Login & receive JWT | ❌ |
| `POST` | `/api/auth/register` | Create new account | ❌ |
| `POST` | `/api/auth/forgot-password` | Request reset email | ❌ |
| `POST` | `/api/auth/reset-password` | Reset with token | ❌ |

</details>

<details>
<summary><b>🩸 Donor</b></summary>
<br/>

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/donor/donate` | Register a new donation | 🔐 Donor |
| `GET` | `/api/donor/history` | Get donation history | 🔐 Donor |

</details>

<details>
<summary><b>🏥 Receiver</b></summary>
<br/>

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/receiver/request` | Submit blood request | 🔐 Receiver |
| `GET` | `/api/receiver/my-requests` | Get all my requests | 🔐 Receiver |

</details>

<details>
<summary><b>👤 Profile</b></summary>
<br/>

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/profile` | Get profile data | 🔐 Any |
| `PUT` | `/api/profile` | Update profile | 🔐 Any |
| `POST` | `/api/Upload/image` | Upload profile photo | 🔐 Any |

</details>

<details>
<summary><b>📣 Notifications</b></summary>
<br/>

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/notifications/my` | Get my notifications | 🔐 Any |
| `PUT` | `/api/notifications/{id}/read` | Mark as read | 🔐 Any |

</details>

<details>
<summary><b>⚡ Admin</b></summary>
<br/>

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/AdminDashboard` | System statistics |
| `GET` | `/api/AdminUsers` | List all users |
| `PUT` | `/api/AdminUsers/{id}/disable` | Disable user |
| `PUT` | `/api/AdminUsers/{id}/enable` | Enable user |
| `PUT` | `/api/AdminUsers/change-role` | Change user role |
| `DELETE` | `/api/AdminUsers/{id}` | Delete user |
| `GET` | `/api/AdminDonations` | List all donations |
| `PUT` | `/api/AdminDonations/{id}/approve` | Approve donation |
| `PUT` | `/api/AdminDonations/{id}/reject` | Reject donation |
| `GET` | `/api/AdminBloodRequests` | List all requests |
| `PUT` | `/api/AdminBloodRequests/{id}/status` | Update request status |
| `DELETE` | `/api/AdminBloodRequests/{id}` | Delete request |
| `GET` | `/api/Campaigns` | List all campaigns |
| `POST` | `/api/AdminCampaigns` | Create campaign |
| `PUT` | `/api/AdminCampaigns/{id}` | Update campaign |
| `DELETE` | `/api/AdminCampaigns/{id}` | Delete campaign |
| `PUT` | `/api/AdminCampaigns/{id}/toggle` | Toggle active state |
| `GET` | `/api/blog` | List all posts |
| `POST` | `/api/AdminBlog/api/admin/blog` | Create blog post |
| `PUT` | `/api/AdminBlog/api/admin/blog/{id}` | Update post |
| `DELETE` | `/api/AdminBlog/api/admin/blog/{id}` | Delete post |
| `DELETE` | `/api/AdminBlog/api/admin/comments/{id}` | Delete comment |
| `POST` | `/api/AdminNotification/global` | Notify all users |
| `POST` | `/api/AdminNotification/user` | Notify specific user |
| `POST` | `/api/AdminNotification/bloodtype` | Notify by blood type |

</details>

<br/>

---

## 🧬 Blood Type Enums

```typescript
// BloodType (used across all APIs)
enum BloodType {
  APositive  = 0,   // A+
  ANegative  = 1,   // A-
  BPositive  = 2,   // B+
  BNegative  = 3,   // B-
  ABPositive = 4,   // AB+  ⭐ Universal Recipient
  ABNegative = 5,   // AB-
  OPositive  = 6,   // O+
  ONegative  = 7,   // O-   🌍 Universal Donor
}

// UserRole
enum UserRole { Admin = 0, Donor = 1, Receiver = 2 }

// RequestStatus
enum RequestStatus { Pending = 0, Approved = 1, Rejected = 2, Completed = 3 }

// DonationType
enum DonationType { WholeBlood = 0, Plasma = 1 }
```

<br/>

---

## 🛠️ Tech Stack

<div align="center">

### Frontend
![React](https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E)
![React Router](https://img.shields.io/badge/React_Router_6-CA4245?style=for-the-badge&logo=react-router&logoColor=white)
![Axios](https://img.shields.io/badge/Axios-671ddf?style=for-the-badge&logo=axios&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-199900?style=for-the-badge&logo=Leaflet&logoColor=white)

### Backend
![ASP.NET](https://img.shields.io/badge/ASP.NET_Core_9-5C2D91?style=for-the-badge&logo=.net&logoColor=white)
![SQL Server](https://img.shields.io/badge/SQL_Server-CC2927?style=for-the-badge&logo=microsoft-sql-server&logoColor=white)
![EF Core](https://img.shields.io/badge/Entity_Framework-5C2D91?style=for-the-badge&logo=.net&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-black?style=for-the-badge&logo=JSON%20web%20tokens)

</div>

<br/>

---

## 🔑 Demo Credentials

```bash
# ⚡ Admin Account
Email:    admin@damplus.com
Password: Admin@1234

# 🩸 Donor Account
Email:    donor@damplus.com
Password: Donor@1234

# 🏥 Receiver Account
Email:    receiver@damplus.com
Password: Receiver@1234
```

<br/>

---

## 📦 Build for Production

```bash
# Frontend — generate optimized build
npm run build
# Output: ./dist (serve with nginx or embed in backend)

# Backend — publish release
dotnet publish -c Release -o ./publish
# Output: ./publish/BloodDonationSystem.exe
```

<br/>

---

## 🤝 Contributing

This project was developed as a graduation thesis. Contributions, issues and feature requests are welcome.

1. Fork the repository
2. Create your branch `git checkout -b feature/amazing-feature`
3. Commit your changes `git commit -m 'Add amazing feature'`
4. Push to the branch `git push origin feature/amazing-feature`
5. Open a Pull Request

<br/>

---

## 📄 License

```
MIT License — Copyright © 2025 DamPlus Team
Open source for academic and educational purposes.
```

<br/>

---

<div align="center">

<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=C8102E&height=120&section=footer&animation=fadeIn" />

<br/>

<a href="#">
  <img src="https://readme-typing-svg.demolab.com?font=Syne&weight=700&size=18&duration=4000&pause=1000&color=C8102E&center=true&vCenter=true&width=600&lines=Made+with+🩸+and+❤️+to+save+lives;One+donation+saves+3+lives+—+Be+the+reason;DamPlus+%7C+Blood+Donation+System+2025" alt="Footer Typing" />
</a>

<br/><br/>

⭐ **Star this repo if it inspired you** ⭐

</div>
