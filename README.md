# Smart Study Scheduler - Project Overview

**Smart Study Scheduler** is a comprehensive web application designed to help students organize their academic workload and optimize their study time.

## Core Features

**1. Task Management (Works)**
- Create and track assignments, projects, and academic tasks
- Automatic priority sorting based on deadlines
- Status tracking (pending/completed)
- Detailed descriptions and deadline management

**2. Exam Planning**
- Schedule upcoming exams with date and subject information
- Configure study parameters: daily study hours, knowledge level, learning type
- Set urgency levels and recommended study hours
- AI-powered study plan generation based on available time

**3. Smart Study Scheduling**
- Automatically generates personalized study schedules
- Adapts to user's available hours each day
- Integrates break management (every 45-60 minutes)
- Optimizes study sessions for maximum retention

**4. Progress Tracking**
- Mark tasks as completed
- Visual progress monitoring throughout exam preparation
- Track study hours and completion rates

## Technical Stack

- **Frontend**: React + TypeScript + Vite
- **UI**: Tailwind CSS + shadcn/ui components
- **Backend**: Lovable Cloud (Supabase)
- **Database**: PostgreSQL with Row Level Security
- **Authentication**: Email/password with secure session management
- **Routing**: React Router with protected routes

## User Flow

1. Land on homepage with feature overview
2. Sign up/login to access dashboard
3. Add works (assignments/tasks) with deadlines
4. Schedule exams with study parameters
5. Generate intelligent study plans
6. Track progress and mark items as completed
