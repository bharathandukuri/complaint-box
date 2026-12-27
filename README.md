# RCE Complaint Box

A full-stack campus grievance management platform featuring a **no-code drag-and-drop form builder**, **runtime Zod schema validation**, **role-based portals**, and **MongoDB schemaless persistence**.

![RCE Complaint Box Demo](docs/screenshots/demo.gif)

---

## ✨ Key Features

- **Dynamic Form Builder (`@dnd-kit`)** — Admins build custom complaint forms visually with drag-and-drop ordering, live preview, and configurable fields (`text`, `textarea`, `number`, `select`, `radio`, `checkbox`, `date/time`, `file upload`, headings, and paragraphs).
- **Runtime Validation & Schemaless Storage** — Student forms compile dynamic **Zod** schemas on the fly via `react-hook-form`, storing submissions in an extensible MongoDB `meta` map without migrations.
- **Role-Based Access Control** — Dedicated portals for **Students** (submit complaints, optional anonymity, track timeline), **Mentors** (scoped to assigned departments & sections), and **Admins** (analytics dashboard, form studio, user & department management).
- **Ready Out of the Box** — `DataInitializer` automatically seeds departments, users, dynamic complaint forms, and sample grievances on first boot.

---

## 📸 Screenshots

| Login Portal | Admin Dashboard (Dark) |
| :---: | :---: |
| ![Login](docs/screenshots/01-login.png) | ![Admin Dashboard](docs/screenshots/02-admin-dashboard.png) |

| Dynamic Form Builder | Complaint Management |
| :---: | :---: |
| ![Form Builder](docs/screenshots/05-admin-form-builder.png) | ![Admin Complaints](docs/screenshots/03-admin-complaints.png) |

| Complaint Details & Timeline | Student Dashboard |
| :---: | :---: |
| ![Complaint Details](docs/screenshots/04-admin-complaint-details.png) | ![Student Dashboard](docs/screenshots/09-student-dashboard.png) |

| Dynamic Student Complaint Form | Mentor Dashboard |
| :---: | :---: |
| ![New Complaint Form](docs/screenshots/10-student-new-complaint.png) | ![Mentor Dashboard](docs/screenshots/08-mentor-dashboard.png) |

| User Management | Department Management |
| :---: | :---: |
| ![Users](docs/screenshots/06-admin-users.png) | ![Departments](docs/screenshots/07-admin-departments.png) |

<details>
<summary>View Light Theme Screenshot</summary>

![Admin Dashboard Light](docs/screenshots/11-admin-dashboard-light.png)

</details>

---

## 🧱 Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Spring Boot 3.5, Java 25, Spring Security 6 (Stateless JWT), Spring Data MongoDB, Bean Validation |
| **Frontend** | React 19, TypeScript, Vite 7, Tailwind CSS v4, shadcn/ui, TanStack Query v5, `@dnd-kit`, Zod, Recharts |
| **Database & Storage** | MongoDB 7, Local multipart file storage with MIME-type streaming |
| **DevOps & Testing** | Docker Compose, JUnit 5, Mockito, Testcontainers (MongoDB 7) |

---

## 🚀 Quick Start

### Option 1: Docker Compose (Recommended)

```bash
git clone https://github.com/your-username/rce-complaint-box.git
cd rce-complaint-box
cp .env.example .env
docker compose up -d --build
```

- **Frontend:** [http://localhost:3000](http://localhost:3000)
- **Backend API:** [http://localhost:8080](http://localhost:8080) (`GET /test` health check)

### Option 2: Local Development

**Prerequisites:** JDK 25, Node.js 20+, and MongoDB 7 running on `localhost:27017`.

```bash
# 1. Start Backend (http://localhost:8080)
cd backend
./mvnw spring-boot:run

# 2. Start Frontend (http://localhost:5173)
cd frontend
npm install
npm run dev
```

---

## 🔑 Default Demo Credentials

| Role | Username | Password | Scope |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin` | `admin123` | Full system access & form builder |
| **Mentor** | `mentor_cse` | `mentor123` | CSE Dept (Sections A & B) |
| **Student** | `student_20rce001` | `student123` | CSE Dept, Section A (`20RCE001`) |

---

## 🧪 Running Tests & Checks

```bash
# Backend unit + Testcontainers integration tests (99 tests)
cd backend && ./mvnw test

# Frontend type-check, build, and lint
cd frontend && npm run build && npm run lint
```

---

## 📄 License

MIT
