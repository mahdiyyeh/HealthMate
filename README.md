# HealthMate 🎓

**A comprehensive wellness and productivity platform designed for students**

HealthMate helps students balance academic success with personal well-being by providing tools to manage schedules, track health habits, and maintain mental wellness throughout their educational journey.

![React](https://img.shields.io/badge/React-18.3-blue?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss)
![Vite](https://img.shields.io/badge/Vite-5.0-646CFF?logo=vite)

## ✨ Features

### 📅 Academic Management
- **Timetable** - Organize your class schedule with recurring events
- **Deadlines** - Track assignments and projects with difficulty levels and estimated hours

### 🧘 Wellness Tracking
- **Mood Logging** - Monitor emotional well-being over time
- **Water Intake** - Stay hydrated with daily tracking
- **Meal Logs** - Keep track of nutrition and caffeine intake

### 🎯 Productivity
- **Focus Sessions** - Pomodoro-style study sessions
- **AI Insights** - Personalized recommendations powered by AI

### 🤝 Social & Support
- **Community Features** - Connect with fellow students
- **Mental Health Resources** - Access support and wellness tips

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or bun

### Installation

```bash
# Clone the repository
git clone <your-repo-url>

# Navigate to project directory
cd healthmate

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

## 🛠️ Tech Stack

| Category | Technology |
|----------|------------|
| Framework | React 18 |
| Language | TypeScript |
| Styling | Tailwind CSS |
| UI Components | shadcn/ui |
| Build Tool | Vite |
| Backend | Lovable Cloud (Supabase) |
| State Management | TanStack Query |
| Routing | React Router |
| Forms | React Hook Form + Zod |

## 📁 Project Structure

```
src/
├── components/     # Reusable UI components
│   └── ui/         # shadcn/ui components
├── hooks/          # Custom React hooks
├── pages/          # Page components
│   └── dashboard/  # Dashboard feature pages
├── integrations/   # External service integrations
└── lib/            # Utility functions
```

## 🔐 Authentication

HealthMate uses secure email-based authentication. Users can:
- Sign up with email and password
- Log in to access personalized features
- Manage their profile and preferences

## 📊 Database Schema

The application uses the following main data models:
- **Profiles** - User information and preferences
- **Timetable Entries** - Class schedules with recurrence support
- **Deadlines** - Academic tasks and assignments
- **Mood Logs** - Emotional wellness tracking
- **Water Logs** - Hydration tracking
- **Meal Logs** - Nutrition and caffeine intake
- **Focus Sessions** - Study session records

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is private and proprietary.

---

Built with ❤️ using [Lovable](https://lovable.dev)
