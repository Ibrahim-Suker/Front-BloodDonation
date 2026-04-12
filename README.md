<div align="center">

<!-- Animated blood drop header -->
<img src="https://readme-typing-svg.demolab.com?font=Syne&weight=800&size=42&pause=1000&color=C8102E&center=true&vCenter=true&width=600&height=80&lines=🩸+DamPlus;نظام+التبرع+بالدم" alt="DamPlus" />

<br/>

<p align="center">
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=white&labelColor=0D0D0D" />
  <img src="https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white&labelColor=0D0D0D" />
  <img src="https://img.shields.io/badge/ASP.NET_Core-9-512BD4?style=for-the-badge&logo=dotnet&logoColor=white&labelColor=0D0D0D" />
  <img src="https://img.shields.io/badge/SQL_Server-CC2927?style=for-the-badge&logo=microsoftsqlserver&logoColor=white&labelColor=0D0D0D" />
  <img src="https://img.shields.io/badge/JWT-Auth-C8102E?style=for-the-badge&logo=jsonwebtokens&logoColor=white&labelColor=0D0D0D" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Status-Production_Ready-22C55E?style=for-the-badge&labelColor=0D0D0D" />
  <img src="https://img.shields.io/badge/Graduation_Project-2025-C8102E?style=for-the-badge&labelColor=0D0D0D" />
  <img src="https://img.shields.io/badge/License-MIT-7874A0?style=for-the-badge&labelColor=0D0D0D" />
</p>

<br/>

> ### **"تبرعك اليوم ينقذ حياة الغد"**
> منصة متكاملة تربط المتبرعين بالدم بالمحتاجين إليه — بنظام إشعارات فوري، خرائط تفاعلية، وإدارة شاملة

<br/>

---

</div>

## 🩸 نظرة عامة

**DamPlus** هو نظام متكامل للتبرع بالدم يخدم ثلاثة أدوار رئيسية:

| الدور | الصلاحيات |
|-------|-----------|
| 🩸 **متبرع (Donor)** | تسجيل التبرعات، متابعة السجل، استقبال إشعارات الطلبات العاجلة |
| 🏥 **محتاج (Receiver)** | إرسال طلبات الدم، تتبع حالة الطلب، إشعارات فورية |
| ⚡ **أدمن (Admin)** | إدارة كاملة للمستخدمين والتبرعات والحملات والمحتوى |

<br/>

---

## ✨ المميزات

<table>
<tr>
<td width="50%">

### 🎯 الواجهة الأمامية
- ⚡ **React 18 + Vite** — أداء عالي وتحميل فوري
- 🎨 **Dark Theme** — تصميم احترافي بألوان داكنة
- 📱 **Responsive** — يعمل على كل الأجهزة
- 🗺️ **Leaflet Maps** — خرائط تفاعلية لحملات التبرع
- 🔔 **Real-time Notifications** — إشعارات فورية
- 🎮 **Games** — ألعاب تعليمية عن التبرع

</td>
<td width="50%">

### 🔧 الباك إند
- 🏗️ **ASP.NET Core 9** — API قوي وسريع
- 🔐 **JWT + Identity** — نظام أمان متكامل
- 🗄️ **SQL Server + EF Core** — قاعدة بيانات موثوقة
- 📤 **Image Upload** — رفع الصور مع التحقق
- 📣 **Push Notifications** — إشعارات بالفصيلة والدور
- 📊 **Admin Dashboard** — إحصائيات شاملة

</td>
</tr>
</table>

<br/>

---

## 🚀 تشغيل المشروع

### المتطلبات

```bash
node >= 18        # Frontend
.NET 9 SDK        # Backend
SQL Server        # Database
```

### 1️⃣ تشغيل الـ Backend

```bash
# استنساخ المشروع
git clone https://github.com/username/damplus-backend.git
cd damplus-backend

# تحديث الـ Connection String في appsettings.json
"ConnectionStrings": {
  "DefaultConnection": "Server=.;Database=BloodDonationDB;Trusted_Connection=True;"
}

# تطبيق الـ Migrations
dotnet ef database update

# تشغيل السيرفر
dotnet run
# ✅ يعمل على: https://localhost:7085
# 📖 API Docs: https://localhost:7085/scalar/v1
```

### 2️⃣ تشغيل الـ Frontend

```bash
# استنساخ المشروع
git clone https://github.com/username/damplus-frontend.git
cd damplus-frontend

# تثبيت الـ dependencies
npm install

# إعداد ملف البيئة
cp .env.example .env
```

```env
# .env
VITE_API_URL=https://localhost:7085
```

```bash
# تشغيل في وضع التطوير
npm run dev
# ✅ يعمل على: http://localhost:5173
```

<br/>

---

## 📁 هيكل المشروع

```
src/
├── 📁 context/
│   └── AuthContext.jsx          # JWT decode + user state + enums
│
├── 📁 services/
│   └── api.js                   # Axios instance + interceptors
│
├── 📁 components/
│   ├── Topbar.jsx               # شريط التنقل العلوي
│   ├── Sidebar.jsx              # القائمة الجانبية
│   └── CampaignMap.jsx          # خريطة الحملات (Leaflet)
│
├── 📁 pages/
│   ├── Home.jsx                 # الصفحة الرئيسية
│   ├── Login.jsx                # تسجيل الدخول
│   ├── Register.jsx             # إنشاء حساب (2 steps)
│   ├── Campaigns.jsx            # حملات التبرع
│   ├── Blog.jsx / BlogPost.jsx  # المدونة الطبية
│   ├── Profile.jsx              # الملف الشخصي
│   ├── Games.jsx                # ألعاب تعليمية
│   │
│   ├── 📁 donor/               # صفحات المتبرع
│   │   ├── DonorDash.jsx
│   │   ├── DonorDonate.jsx
│   │   ├── DonorHistory.jsx
│   │   └── DonorNotifs.jsx
│   │
│   ├── 📁 receiver/            # صفحات المحتاج
│   │   ├── ReceiverDash.jsx
│   │   ├── ReceiverRequest.jsx
│   │   ├── ReceiverRequests.jsx
│   │   └── ReceiverNotifs.jsx
│   │
│   └── 📁 admin/               # صفحات الأدمن
│       ├── AdminDash.jsx
│       ├── AdminUsers.jsx
│       ├── AdminDonations.jsx
│       ├── AdminRequests.jsx
│       ├── AdminCampaigns.jsx
│       ├── AdminBlog.jsx
│       ├── AdminComments.jsx
│       └── AdminNotif[Global/User/Blood].jsx
│
└── App.jsx                      # Routes + Layout + Sidebar state
```

<br/>

---

## 🔗 API Endpoints

<details>
<summary><b>🔐 Auth</b></summary>

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/login` | تسجيل الدخول |
| `POST` | `/api/auth/register` | إنشاء حساب |
| `POST` | `/api/auth/forgot-password` | نسيت كلمة المرور |
| `POST` | `/api/auth/reset-password` | إعادة تعيين كلمة المرور |

</details>

<details>
<summary><b>🩸 Donor</b></summary>

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/donor/donate` | تسجيل تبرع جديد |
| `GET` | `/api/donor/history` | سجل التبرعات |

</details>

<details>
<summary><b>🏥 Receiver</b></summary>

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/receiver/request` | إرسال طلب دم |
| `GET` | `/api/receiver/my-requests` | طلباتي |

</details>

<details>
<summary><b>👤 Profile</b></summary>

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/profile` | جلب بيانات الملف |
| `PUT` | `/api/profile` | تعديل البيانات |
| `POST` | `/api/Upload/image` | رفع صورة البروفيل |

</details>

<details>
<summary><b>⚡ Admin</b></summary>

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/AdminDashboard` | الإحصائيات |
| `GET/PUT/DELETE` | `/api/AdminUsers` | إدارة المستخدمين |
| `GET/PUT` | `/api/AdminDonations` | إدارة التبرعات |
| `GET/PUT/DELETE` | `/api/AdminBloodRequests` | إدارة الطلبات |
| `GET/POST/PUT/DELETE` | `/api/AdminCampaigns` | إدارة الحملات |
| `POST/PUT/DELETE` | `/api/AdminBlog` | إدارة المدونة |
| `POST` | `/api/AdminNotification/global` | إشعار عام |
| `POST` | `/api/AdminNotification/user` | إشعار لمستخدم |
| `POST` | `/api/AdminNotification/bloodtype` | إشعار بفصيلة |

</details>

<br/>

---

## 🩸 فصائل الدم المدعومة

```
A+  │  A-  │  B+  │  B-  │  AB+  │  AB-  │  O+  │  O-
```

> 🌍 **O-** المتبرع العالمي — يمكنه التبرع لأي فصيلة
> ⭐ **AB+** المستقبل العالمي — يستقبل من أي فصيلة

<br/>

---

## 🛠️ التقنيات المستخدمة

### Frontend
![React](https://img.shields.io/badge/React_18-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite_5-646CFF?style=flat-square&logo=vite&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router_6-CA4245?style=flat-square&logo=reactrouter&logoColor=white)
![Axios](https://img.shields.io/badge/Axios-5A29E4?style=flat-square&logo=axios&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-199900?style=flat-square&logo=leaflet&logoColor=white)
![JWT Decode](https://img.shields.io/badge/JWT--Decode-000000?style=flat-square&logo=jsonwebtokens&logoColor=white)

### Backend
![ASP.NET](https://img.shields.io/badge/ASP.NET_Core_9-512BD4?style=flat-square&logo=dotnet&logoColor=white)
![SQL Server](https://img.shields.io/badge/SQL_Server-CC2927?style=flat-square&logo=microsoftsqlserver&logoColor=white)
![EF Core](https://img.shields.io/badge/EF_Core-512BD4?style=flat-square&logo=dotnet&logoColor=white)
![Identity](https://img.shields.io/badge/ASP.NET_Identity-512BD4?style=flat-square&logo=dotnet&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=flat-square&logo=jsonwebtokens&logoColor=white)

<br/>

---

## 🔑 بيانات الدخول للعرض

```
👑 Admin
   Email:    admin@damplus.com
   Password: Admin@123

🩸 Donor
   Email:    donor@damplus.com
   Password: Donor@123

🏥 Receiver
   Email:    receiver@damplus.com
   Password: Receiver@123
```

<br/>

---

## 📸 لقطات الشاشة

| الصفحة | الوصف |
|--------|-------|
| 🏠 Home | صفحة رئيسية مع إحصائيات حية وحملات نشطة |
| 🩸 Donor Dashboard | لوحة تحكم المتبرع مع chart للتبرعات |
| 🏥 Receiver | إرسال طلبات الدم مع تحديد المستشفى والمدينة |
| ⚡ Admin | لوحة إدارة شاملة مع كل الإحصائيات |
| 🗺️ Campaigns | خريطة تفاعلية لحملات التبرع |

<br/>

---

## 🎓 مشروع التخرج

<div align="center">

```
┌─────────────────────────────────────────┐
│           مشروع التخرج 2025            │
│                                         │
│   نظام إلكتروني متكامل للتبرع بالدم   │
│                                         │
│   Frontend: React + Vite               │
│   Backend:  ASP.NET Core 9             │
│   Database: SQL Server                 │
└─────────────────────────────────────────┘
```

</div>

<br/>

---

## 📄 الترخيص

```
MIT License — مشروع مفتوح المصدر لأغراض أكاديمية
```

<br/>

---

<div align="center">

**صُنع بـ 🩸 و ❤️ لإنقاذ الأرواح**

<br/>

<img src="https://readme-typing-svg.demolab.com?font=Cairo&weight=700&size=18&pause=2000&color=C8102E&center=true&vCenter=true&width=500&lines=تبرعك+الواحد+ينقذ+حياة+3+أشخاص;كن+سبباً+في+إنقاذ+حياة+🩸" alt="Footer" />

</div>
