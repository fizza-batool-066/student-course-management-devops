# Student Course Management System (EduFlow)

A modern, production-ready full-stack **Student Course Management System** built on a **Three-Tier Architecture** (Presentation Tier, Application Tier, Data Tier) and engineered for a complete **DevOps & Cloud Computing** workflow using **Neon PostgreSQL, Docker, Kubernetes, Terraform, Ansible, Jenkins, Prometheus, Grafana, Trivy, and SonarQube**.

---

## Architecture Overview

```mermaid
flowchart LR
    U[User Browser] -->|HTTP/HTTPS| N[Nginx Reverse Proxy / Ingress]
    N -->|/| FE["Frontend Tier<br/>React + Vite + Tailwind"]
    N -->|/api| BE["Application Tier<br/>Node.js + Express REST API"]
    BE -->|DATABASE_URL + SSL| DB[("Data Tier<br/>Neon PostgreSQL / Local Postgres")]
    P[Prometheus] -->|Scrape /metrics| BE
    G[Grafana] -->|Query| P
```

## Project Structure

```text
student-course-management/
├── frontend/                  # React.js (Vite), Tailwind CSS, Axios, React Router, Recharts
├── backend/                   # Node.js, Express.js (MVC), JWT, bcryptjs, pg, Zod, Morgan, prom-client
├── docker/                    # Multi-stage Dockerfiles and Nginx reverse proxy configuration
├── kubernetes/                # Deployment, Service, ConfigMap, Secret, and Ingress manifests
├── terraform/                 # AWS VPC, Public Subnet, IGW, Security Group, EC2, Elastic IP
├── ansible/                   # Automated provisioning & deployment playbook
├── jenkins/                   # SonarQube config, Trivy scan script, Jenkins setup guide
├── monitoring/                # Prometheus config, Grafana provisioning & dashboard JSON
├── docker-compose.yml         # Local development stack (Frontend + Backend + Postgres)
├── docker-compose.prod.yml    # Production stack targeting Neon PostgreSQL
├── Jenkinsfile                # Full CI/CD pipeline
├── .env.example               # Environment variable template (no hardcoded credentials)
└── README.md
```

---

## Features & Modules

- **Authentication & Authorization**: Register, Login, Logout, JWT authentication, bcrypt password hashing, and role-based access control (`admin` & `student`).
- **Admin Dashboard**: KPI summary cards (`Total Students`, `Total Courses`, `Total Enrollments`, `Avg. Credits`), interactive Recharts visualizations (Enrollments by Course bar chart, Students by Department donut chart, Semester Distribution chart), and recent enrollments table.
- **Student Management**: View, search, filter by department, add, edit, and delete students (admin write access).
- **Course Management**: View, search, add, edit, and delete courses, plus one-click student self-enrollment.
- **Enrollment Management**: Enroll students, remove enrollments, and search/view enrolled courses (students see only their own enrollments).
- **UI/UX**: Responsive sidebar & navbar, dark/light mode toggle persisted in `localStorage`, loading spinners, toast notifications, modal dialogs, confirmation dialogs, and inline form validation.
- **Observability & Logging**: Morgan HTTP request logging, `/api/health` readiness endpoint, and `/metrics` Prometheus endpoint.

---

## Database Schema

Four PostgreSQL tables are defined in [`backend/src/config/schema.sql`](backend/src/config/schema.sql):

- `users`: `id`, `name`, `email`, `password`, `role`, `created_at`
- `students`: `id`, `name`, `email`, `department`, `semester`
- `courses`: `id`, `course_name`, `teacher`, `credits`
- `enrollments`: `id`, `student_id`, `course_id`, `created_at` (unique `(student_id, course_id)`, cascading deletes)

### REST API Endpoints

| Module | Method | Endpoint | Access |
| --- | --- | --- | --- |
| Auth | `POST` | `/api/auth/register` | Public |
| Auth | `POST` | `/api/auth/login` | Public |
| Auth | `GET` | `/api/auth/me` | Authenticated |
| Auth | `POST` | `/api/auth/logout` | Authenticated |
| Dashboard | `GET` | `/api/dashboard/stats` | Authenticated |
| Students | `GET` | `/api/students?search=&department=&semester=` | Authenticated |
| Students | `GET` | `/api/students/:id` | Authenticated |
| Students | `POST` | `/api/students` | Admin |
| Students | `PUT` | `/api/students/:id` | Admin |
| Students | `DELETE` | `/api/students/:id` | Admin |
| Courses | `GET` | `/api/courses?search=` | Authenticated |
| Courses | `GET` | `/api/courses/:id` | Authenticated |
| Courses | `POST` | `/api/courses` | Admin |
| Courses | `PUT` | `/api/courses/:id` | Admin |
| Courses | `DELETE` | `/api/courses/:id` | Admin |
| Enrollments | `GET` | `/api/enrollments?search=&studentId=&courseId=` | Authenticated |
| Enrollments | `POST` | `/api/enrollments` | Admin / Self |
| Enrollments | `DELETE` | `/api/enrollments/:id` | Admin / Self |
| System | `GET` | `/api/health` | Public |
| Monitoring | `GET` | `/metrics` | Public / Internal |

---

## Installation (Local Development)

### Prerequisites
- Node.js >= 18
- npm >= 9
- PostgreSQL (local or a free [Neon PostgreSQL](https://neon.tech) project)

### 1. Clone and configure environment variables

```bash
git clone <your-repo-url>
cd student-course-management
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

### 2. Backend Setup

```bash
cd backend
npm install

# Initialize database schema (uses DATABASE_URL from backend/.env)
npm run db:init

# Optional: seed sample data (requires SEED_ADMIN_PASSWORD in backend/.env)
npm run db:seed

# Start development server (port 5000)
npm run dev
```

### 3. Frontend Setup

```bash
cd frontend
npm install

# Start Vite dev server (port 5173, proxies /api to localhost:5000)
npm run dev
```

---

## Environment Variables

> **Security**: Never commit real `.env` files or hardcode database credentials.

### Backend (`backend/.env`)

| Variable | Description | Example |
| --- | --- | --- |
| `NODE_ENV` | Runtime environment | `development` / `production` |
| `PORT` | Backend HTTP port | `5000` |
| `DATABASE_URL` | PostgreSQL or Neon connection string | `postgresql://<user>:<pass>@<host>.neon.tech/<db>?sslmode=require` |
| `DATABASE_SSL` | Force SSL (`true` for Neon / cloud DBs) | `true` / `false` |
| `JWT_SECRET` | Secret key for signing JWTs | Long random 32+ char string |
| `JWT_EXPIRES_IN` | Token expiration | `7d` |
| `CORS_ORIGIN` | Comma-separated allowed origins | `http://localhost:5173,http://localhost:3000` |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window in ms | `900000` |
| `RATE_LIMIT_MAX` | Max requests per window per IP | `200` |
| `AUTO_INIT_DB` | Auto-run `schema.sql` on startup | `true` |
| `SEED_ADMIN_PASSWORD` | Password used by `npm run db:seed` | Strong password |

### Frontend (`frontend/.env`)

| Variable | Description | Default |
| --- | --- | --- |
| `VITE_API_URL` | Base API URL used by Axios | `/api` |

### Using Neon PostgreSQL

1. Create a database project at [https://neon.tech](https://neon.tech).
2. Copy the connection string (`postgresql://...?sslmode=require`).
3. Set `DATABASE_URL` to that string and `DATABASE_SSL=true`.
4. The backend automatically enables SSL when `DATABASE_URL` contains `neon.tech` or `sslmode=require`.

---

## Docker

### Local Stack (Frontend + Backend + Local PostgreSQL)

```bash
cp .env.example .env
# Edit .env with local DB password & JWT_SECRET
docker compose up -d --build
```

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:5000/api/health`
- Prometheus metrics: `http://localhost:5000/metrics`

### Production Stack (Neon PostgreSQL)

Update `.env` with your Neon `DATABASE_URL`, `DATABASE_SSL=true`, and a strong `JWT_SECRET`, then run:

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

---

## Terraform (AWS Infrastructure)

Provisions:
- VPC (`10.0.0.0/16`)
- Public Subnet (`10.0.1.0/24`)
- Internet Gateway & Route Table
- Security Group (SSH, HTTP, HTTPS, 3000, 5000, Prometheus, Grafana)
- Ubuntu 22.04 EC2 Instance (encrypted GP3 root volume, IMDSv2 enforced)
- Elastic IP & Association

```bash
cd terraform
cp terraform.tfvars.example terraform.tfvars
# Edit terraform.tfvars with your AWS key pair name and restricted ssh_allowed_cidr

terraform init
terraform validate
terraform plan
terraform apply
```

Record the `elastic_ip` output for Ansible and Jenkins.

---

## Ansible (Configuration Management)

The playbook installs **Git, Docker, Docker Compose plugin, Node.js, and Nginx**, clones the repository, configures Nginx reverse proxying, and launches `docker-compose.prod.yml`.

```bash
cd ansible
cp inventory.ini.example inventory.ini
# Replace REPLACE_WITH_ELASTIC_IP and SSH key path in inventory.ini

export DATABASE_URL="postgresql://<user>:<pass>@<endpoint>.neon.tech/<db>?sslmode=require"
export JWT_SECRET="<strong-random-secret>"

ansible-playbook playbook.yml
```

---

## AWS Deployment Summary

1. Provision infrastructure with `terraform apply` (creates VPC, Subnet, SG, EC2, EIP).
2. Configure server and deploy containers using `ansible-playbook playbook.yml`.
3. Verify `http://<ELASTIC_IP>/` and `http://<ELASTIC_IP>/api/health`.
4. (Optional) Start monitoring stack with `docker compose -f monitoring/docker-compose.monitoring.yml up -d`.

---

## Kubernetes

Manifests are located in `kubernetes/`:
- `configmap.yaml` — Non-sensitive runtime configuration
- `secret.yaml` — Secret template (inject real values via `kubectl create secret`)
- `deployment.yaml` — Namespace, Backend (2 replicas + probes + Prometheus annotations), Frontend (2 replicas + probes)
- `service.yaml` — ClusterIP services (`backend:5000`, `frontend:80`)
- `ingress.yaml` — NGINX Ingress routing `/api`, `/metrics`, and `/` with TLS template

```bash
# Update image names in kubernetes/deployment.yaml and host in configmap/ingress first
kubectl apply -f kubernetes/deployment.yaml
kubectl apply -f kubernetes/configmap.yaml

# Recommended: create secret via CLI instead of storing values in YAML
kubectl create secret generic scms-secrets -n scms \
  --from-literal=DATABASE_URL="postgresql://<user>:<pass>@<endpoint>.neon.tech/<db>?sslmode=require" \
  --from-literal=JWT_SECRET="<strong-random-secret>"

kubectl apply -f kubernetes/service.yaml
kubectl apply -f kubernetes/ingress.yaml
kubectl get pods,svc,ingress -n scms
```

---

## Jenkins Pipeline

The root [`Jenkinsfile`](Jenkinsfile) includes stages:
1. **Checkout**
2. **Install Dependencies** (parallel backend & frontend)
3. **Run Tests** (parallel Jest API tests & Vitest component tests)
4. **Build Frontend** (`npm run build`)
5. **Build Backend** (`npm run build`)
6. **SonarQube & Security Scan** (optional, enable with `ENABLE_SECURITY='true'`)
7. **Docker Build**
8. **Docker Image Scan (Trivy)** (optional, enable with `ENABLE_SECURITY='true'`)
9. **Docker Push**
10. **Deploy** (SSH into AWS EC2 and update via Docker Compose)

See [`jenkins/jenkins-setup.md`](jenkins/jenkins-setup.md) for required Jenkins plugins and credential IDs.

---

## Testing

### Backend API Tests (Jest + Supertest)

```bash
cd backend
npm test
npm run test:coverage
```

### Frontend Component Tests (Vitest + React Testing Library)

```bash
cd frontend
npm test
```

### Production Build Check

```bash
cd frontend && npm run build
cd ../backend && npm run build
```

---

## Monitoring (Prometheus & Grafana)

The Express backend exposes Prometheus metrics at **`GET /metrics`**, including:
- `scms_http_requests_total` (method, route, status_code)
- `scms_http_request_duration_seconds` (latency histogram)
- `scms_http_active_requests` (in-flight gauge)
- Default Node.js runtime metrics (`scms_process_*`, `scms_nodejs_*`)

Launch the monitoring stack:

```bash
export GRAFANA_ADMIN_PASSWORD="choose_a_strong_password"
docker compose -f monitoring/docker-compose.monitoring.yml up -d
```

- **Prometheus**: `http://localhost:9090`
- **Grafana**: `http://localhost:3001` (dashboard **SCMS Backend Metrics** is auto-provisioned)

---

## Security

- **Helmet** HTTP security headers on Express and security headers on Nginx.
- **CORS** allow-list driven by `CORS_ORIGIN`.
- **Rate Limiting** via `express-rate-limit` on `/api/*`.
- **Parameterized SQL Queries** everywhere to prevent SQL injection.
- **Zod Validation** on all incoming request bodies and URL params.
- **JWT + bcryptjs** authentication with role-based access control.
- **Non-root container user** in `docker/backend.Dockerfile`.
- **IMDSv2 & encrypted EBS** in Terraform EC2 configuration.
- **Trivy** scanning script: `./jenkins/trivy-scan.sh fs .` or `./jenkins/trivy-scan.sh image <image:tag>`.
- **SonarQube** configuration: `jenkins/sonar-project.properties`.
