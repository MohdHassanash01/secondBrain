# 🧠 SecondBrain

SecondBrain is a full-stack web application that helps users organize and manage their favorite YouTube videos and Twitter (X) posts in one place. Users can save content, set reminders for YouTube videos, and receive email notifications at their preferred time.

The application is built with a scalable architecture using **Redis**, **BullMQ**, **Docker**, and is deployed on **AWS ECS**.

**LINK = https://secondbrain.hassanashraf.xyz** 

---

## ✨ Features

- 🔐 User Authentication (Signup & Signin)
- 📺 Save YouTube videos
- 🐦 Save Twitter (X) posts
- ⏰ Set reminders for YouTube videos
- 📧 Receive email reminders at the scheduled time
- 🚀 Fast content retrieval using Redis caching
- 📦 Background job processing using BullMQ
- 🐳 Dockerized application
- ☁️ Deployed on AWS using ECR and ECS

---

# 🛠️ Tech Stack

## Frontend

- React
- TypeScript
- Context API
- Axios
- React Router

## Backend

- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose
- JWT Authentication
- Zod Validation

## Caching

- Redis

## Queue Management

- BullMQ

## Email Service

- Nodemailer

## Containerization

- Docker

## Cloud

- AWS ECR
- AWS ECS
- Application Load Balancer (ALB)

---

# 🚀 Application Workflow

### 1. User Authentication

- User signs up
- User signs in
- JWT token is generated

---

### 2. Save Content

Users can save:

- YouTube videos
- Twitter (X) posts

Each content includes:

- Title
- Link
- Tags
- Content Type
- Reminder Time (optional)

---

### 3. Email Reminder

When a user sets a reminder:

1. Backend creates a BullMQ job.
2. Job is stored in Redis.
3. BullMQ waits until the scheduled time.
4. Worker processes the job.
5. Nodemailer sends an email reminder.
6. User receives an email with the video link.

---

### 4. Redis Cache

Frequently requested data is cached in Redis.

Instead of querying MongoDB every time:

```
Client
   │
   ▼
Redis Cache
   │
Cache Hit
   │
Return Data
```

If data is not available:

```
MongoDB
     │
     ▼
Store in Redis
     │
Return Response
```

This improves application performance and reduces database load.

---

# 📂 Project Structure

```
secondbrain/

│
├── frontend/
│   ├── src/
│   ├── components/
│   ├── context/
│   ├── pages/
│   └── ...
│
├── backend/
│   ├── src/
│   │
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── workers/
│   ├── queues/
│   ├── utils/
│   └── ...
│
├── Dockerfile
├── docker-compose.yml
└── README.md
```

---

# ⚙️ Environment Variables

```env
PORT=5000

MONGO_URI=

JWT_SECRET=

REDIS_URL=

SMTP_USER=

SMTP_PASS=

FRONTEND_URL=
```

---

# 📦 Installation

## Clone Repository

```bash
git clone https://github.com/MohdHassanash01/secondBrain
```

---

## Backend

```bash
cd backend

npm install

npm run dev
```

---

## Frontend

```bash
cd frontend

npm install

npm run dev
```

---

# 🐳 Docker

Build Docker image

```bash
docker build -t secondbrain .
```

Run container

```bash
docker run -p 5000:5000 secondbrain
```

---

# ☁️ AWS Deployment

The application is deployed using AWS services.

Deployment workflow:

```
Local Development
        │
        ▼
Docker Image
        │
        ▼
Amazon ECR
        │
        ▼
Amazon ECS
        │
        ▼
Application Load Balancer
        │
        ▼
Live Application
```

AWS Services Used:

- Amazon ECS
- Amazon ECR
- Application Load Balancer
- IAM

---

# 📧 Email Reminder Flow

```
User sets reminder
        │
        ▼
Express API
        │
        ▼
BullMQ Queue
        │
        ▼
Redis
        │
(wait until scheduled time)
        │
        ▼
Worker
        │
        ▼
Nodemailer
        │
        ▼
User Email Inbox
```

---

# ⚡ Redis Cache Flow

```
Request
   │
   ▼
Redis
 │     │
 │     │
Hit   Miss
 │     │
 │     ▼
 │   MongoDB
 │     │
 │     ▼
 └── Store in Redis
        │
        ▼
    Response
```

---

# 🔒 Authentication

- JWT Authentication
- Password Hashing
- Protected Routes

---

# 🚀 Future Improvements

- AI-powered content recommendations
- Search by tags
- Folder organization
- Share collections
- Multiple reminder notifications
- Mobile application
- Push notifications

---

# 📸 Screenshots

Add screenshots here:

- Login Page
- Dashboard
- Add Content
- Reminder Feature
- YouTube Collection
- Twitter Collection

---

# 👨‍💻 Author

**Hassan Ashraf**

https://github.com/MohdHassanash01/secondBrain

---

