# Q-Insight – Smart Quality Consultation Hub

منصة ذكاء الجودة الأولى من نوعها في القطاع الصحي السعودي

## 🌟 Overview

Q-Insight is a premium, enterprise-grade web platform designed for healthcare quality consultation in Saudi Arabia. Built with a futuristic glass design aesthetic, RTL-first Arabic UI, and modern web technologies.

## 🚀 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS with custom glass design system
- **UI Components**: Custom premium glass components
- **Icons**: Lucide React
- **Animations**: Framer Motion
- **Forms**: React Hook Form + Zod (ready for integration)

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── page.tsx           # Marketing landing page
│   ├── about/             # About page
│   ├── layout.tsx         # Root layout (RTL Arabic)
│   └── app/               # Authenticated app section
│       ├── page.tsx       # Dashboard
│       ├── consultation/  # New consultation flow
│       ├── consultations/ # Consultations list & detail
│       ├── knowledge/     # Knowledge library
│       ├── auditor/       # Document auditor
│       ├── reviewer/      # Reviewer dashboard
│       └── analytics/     # Analytics dashboard
├── components/
│   ├── ui/                # Design system components
│   │   ├── GlassCard.tsx
│   │   ├── GlowButton.tsx
│   │   ├── PathwayCrystalCard.tsx
│   │   ├── StatusBadge.tsx
│   │   ├── ChatBubble.tsx
│   │   ├── ComplianceRing.tsx
│   │   ├── FloatingStatCard.tsx
│   │   ├── ConsultationStepper.tsx
│   │   ├── UploadDropzone.tsx
│   │   ├── KnowledgeCard.tsx
│   │   ├── RiskIndicator.tsx
│   │   ├── EmptyState.tsx
│   │   └── SkeletonLoader.tsx
│   └── layout/            # App shell components
│       ├── Sidebar.tsx
│       ├── TopBar.tsx
│       └── AppShell.tsx
├── data/
│   └── mock-data.ts       # Realistic mock data
├── types/
│   └── index.ts           # TypeScript interfaces
└── lib/
    └── utils.ts           # Utility functions
```

## 🎨 Design System

### Premium Glass – Future Executive

- **Dark Mode**: Deep space backgrounds with subtle mesh gradients
- **Glass Effects**: Frosted panels with backdrop blur
- **Glow Borders**: Subtle cyan/violet glowing accents
- **Typography**: Arabic-first with elegant large fonts
- **Animations**: Smooth Framer Motion transitions

### Color Palette

- **Primary**: Cyan (#06b6d4) to Teal (#14b8a6)
- **Secondary**: Violet (#8b5cf6) to Purple (#a855f7)
- **Success**: Emerald (#10b981)
- **Warning**: Amber (#f59e0b)
- **Danger**: Rose (#f43f5e)

## 🔧 Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Run development server**:
   ```bash
   npm run dev
   ```

3. **Open in browser**:
   ```
   http://localhost:3000
   ```

## 📱 Pages & Features

### Marketing Website
- **Landing Page** (`/`): Cinematic hero, pillars, how-it-works, audiences, CTA
- **About Page** (`/about`): Vision, mission, strategic role

### Application Dashboard
- **Dashboard** (`/app`): Stats, recent consultations, quick actions, AI suggestions
- **New Consultation** (`/app/consultation/new`): 5-step guided flow
- **Consultations List** (`/app/consultations`): Filter, search, status badges
- **Consultation Detail** (`/app/consultations/[id]`): Chat interface, timeline
- **Knowledge Library** (`/app/knowledge`): Searchable FAQ with filters
- **Document Auditor** (`/app/auditor`): Upload, analyze, compliance scoring
- **Reviewer Dashboard** (`/app/reviewer`): Pending cases, quick actions
- **Analytics** (`/app/analytics`): Charts, trends, hospital performance

## 👥 User Roles

- **Hospital User**: Submit consultations, view knowledge base
- **Cluster Reviewer**: Review and approve consultations
- **Admin**: Full access to all features and analytics

## 🔮 Consultation Pathways

1. **Accreditation**: CBAHI/JCI standards compliance
2. **Documents**: Policies, procedures, forms review
3. **Committees**: Medical committees guidance
4. **Patient Safety**: Incident reporting, risk management

## 📊 Mock Data

The platform includes realistic mock data for:
- Hospitals (5 facilities)
- Users (multiple roles)
- Consultation cases
- Messages
- Knowledge items
- Audit reports
- Analytics snapshots

## 🌐 Internationalization

- **RTL-first**: Arabic as primary language
- **English toggle**: Ready for bilingual support
- **Arabic typography**: Noto Sans Arabic font

## 📄 License

© 2024 Q-Insight. All rights reserved.
