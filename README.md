# Urban Clap Clone API

A RESTful backend API for a service marketplace platform inspired by Urban Clap / Urban Company.

The application allows customers to discover and book home-service providers such as plumbers, electricians, cleaners, AC repair professionals, painters, and carpenters.

The backend provides APIs for user authentication, service categories, service providers, bookings, reviews and ratings, notifications, and other marketplace operations.

---

## 📌 Project Overview

The Urban Clap Clone API is designed as a two-sided service marketplace connecting:

- **Customers** who need home services
- **Service Providers** who offer those services

The backend manages user accounts, provider profiles, service availability, bookings, reviews, ratings, and authentication.

The project follows a modular REST API architecture using Node.js and Express.js, with Firebase services used for authentication and data management.

---

## 🎯 Project Objectives

The main objectives of this project are:

- Provide secure user registration and authentication
- Support Customer and Service Provider roles
- Manage service categories
- Allow customers to search and view service providers
- Manage provider availability
- Create and manage service bookings
- Prevent booking conflicts
- Calculate booking prices based on service duration
- Allow customers to review completed services
- Maintain provider ratings
- Provide notification support for booking status changes
- Store application data using Firebase services
- Provide secure and validated REST APIs

---

# 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | Backend runtime |
| Express.js | REST API framework |
| Firebase Authentication | User authentication |
| Firebase Firestore | Database |
| Firebase Storage | File/document storage |
| JWT / Firebase ID Tokens | Authentication and authorization |
| Express Validator | Request validation |
| Helmet | HTTP security headers |
| CORS | Cross-origin request handling |
| Morgan | HTTP request logging |
| Express Rate Limit | API rate limiting |
| dotenv | Environment configuration |
| Nodemon | Development server |

---

# 🏗️ Project Structure

```text
urban-clap-api/
│
├── src/
│   │
│   ├── config/
│   │   └── firebase.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── bookingController.js
│   │   ├── categoryController.js
│   │   ├── providerController.js
│   │   ├── reviewController.js
│   │   └── userController.js
│   │
│   ├── middlewares/
│   │   ├── auth.js
│   │   ├── validation.js
│   │   └── errorHandler.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Booking.js
│   │   ├── Provider.js
│   │   └── Review.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── bookingRoutes.js
│   │   ├── categoryRoutes.js
│   │   ├── providerRoutes.js
│   │   ├── reviewRoutes.js
│   │   └── userRoutes.js
│   │
│   ├── services/
│   │   ├── firebaseService.js
│   │   └── notificationService.js
│   │
│   ├── utils/
│   │   └── helpers.js
│   │
│   └── app.js
│
├── server.js
├── .env
├── .env.example
├── .gitignore
├── package.json
└── README.md


