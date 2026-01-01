# DevOps Coffee

## 1. Introduction

DevOps Coffee is a full-stack application designed to demonstrate a complete CI/CD and DevSecOps pipeline using GitHub Actions, Docker, and Ansible. As functionality expanded to include authentication, ordering workflows, checkout, persistent order history, and feature flags, the system required automated validation and deployment to ensure reliability, maintainability, and environment consistency.

This project applies automation, containerization, testing, scanning, and Infrastructure as Code (IaC) to deliver a reproducible and secure workflow from code commit to production deployment.

---

## 2. Repository Structure

```text
.
├── .github/
│   └── workflows/
│       ├── .gitleaks.toml               # Gitleaks configuration
│       ├── continuous-integration.yml   # main CI (lint, test, build)
│       ├── dockerfile-lint.yml          # Hadolint for Dockerfiles
│       ├── feature-checkout.yml         # CI for feature branches
│       ├── gitleaks.yml                 # secret scanning
│       ├── lint.yml                     # ESLint workflow
│       ├── run-ansible.yaml             # CD: calls Ansible on VM
│       ├── sbom.yml                     # CycloneDX + Grype SBOM scan
│       ├── security.yml                 # npm audit / Snyk / Trivy
│       ├── toggle-feature.yml           # feature flag automation
│       └── zap-baseline.yml             # OWASP ZAP baseline DAST
│
│                     
├── .trivyignore                         # Ignore list for Trivy
│
├── ansible/
│   ├── templates/
│   │   └── nginx-lb.conf.j2            # Nginx template (if used)
│   ├── 1-setup-runtime.yml             # install Docker, Nginx, runtime
│   ├── 2-deploy-coffee.yml             # deploy coffee containers
│   ├── Dockerfile.ansible              # image for Ansible runner (old)
│   ├── Dockerfile.ansible1             # updated Ansible runner image
│   ├── hosts.ini                       # inventory (VM definition)
│   └── update-security.yml             # OS patching, UFW, Fail2ban
│
├── coffeeProject/                       # application source
│   ├── config/
│   │   └── feature_flags.json          # runtime feature flags (toggled by CI)
│   ├── public/                         # frontend (served by Nginx)
│   │   ├── Dockerfile.frontend         # frontend Dockerfile
│   │   ├── auth.js                     # login/signup logic
│   │   ├── checkout.html               # checkout page
│   │   ├── index.html                  # main menu / landing page
│   │   ├── login.html                  # login UI
│   │   ├── nginx.conf                  # Nginx config for frontend container
│   │   ├── order.html                  # order history UI
│   │   └── script.js                   # shared frontend JS
│   ├── test/                           # backend tests (Mocha + Chai)
│   │   ├── app.test.js
│   │   └── auth.test.js
│   ├── .dockerignore
│   ├── .gitignore
│   ├── Dockerfile                      # backend Dockerfile
│   ├── app.js                          # helper / legacy logic
│   ├── coffee-delivery-service@1.0.0   # generated artifact (kept for ref)
│   ├── data.js                         # seed / sample data (coffee menu)
│   ├── db.js                           # SQLite DB setup and queries
│   ├── delete.text                     # note / scratch file
│   ├── eslint.config.js                # ESLint configuration
│   ├── orders.db                       # SQLite database file
│   ├── package-lock.json
│   ├── package.json
│   └── server.js                       # main backend server (Express)
│
├── images/
│   ├── Pipeline2.drawio.png            # CI/CD pipeline diagram
│   ├── Updated_Workflow.jpeg
│   ├── pipeline.xml                    # draw.io source for pipeline diagram
│   └── workflow.jpeg
│
├── nginx/                              # extra nginx configs (if used)
│   └── nginx.conf (or related files)
│
├── docker-compose.yml                  # compose for backend + frontend
├── README.md                           # project README (this file)
├── final_report.md                     # course report
├── status_report_1.md
├── status_report_2.md
└── coffeeProject.zip                   # archived app source 
```

---

## 3. Detailed Code Description

### 3.1 Backend (Node.js + Express)

**Location:** `coffeeProject/`

The backend is implemented using a flat-file Express structure (no separate controllers/routers directories). All server logic, routing, database access, and feature-flag behavior are contained within a small set of files.

**Key files:**

- **`server.js`**  
  Main entrypoint for the backend. It:
  - Creates the Express application  
  - Registers routes for core endpoints (`/coffees`, `/order`, `/orders`, `/checkout`, auth) directly or via small helper functions  
  - Loads feature flags from `config/feature_flags.json` to enable/disable behavior at runtime  
  - Integrates with the SQLite database through `db.js`  
  - Exposes `/health` endpoint (used by CI/CD and Ansible to verify successful deployment)

- **`db.js`**  
  Handles all SQLite-related logic:
  - Connects to `orders.db`  
  - Creates tables if needed  
  - Inserts new orders  
  - Fetches order history for the order dashboard  

  This file is directly invoked from `server.js` to keep the data layer simple and deterministic.

- **`data.js`**  
  Contains static seed data for the coffee menu returned by the `/coffees` endpoint. This keeps the application simple while still exercising database and API logic.

- **`app.js`**  
  Contains older helper code and utilities that were used during refactoring and may still be referenced by tests or certain routes.

- **`config/feature_flags.json`**  
  Simple JSON file that controls runtime behavior (for example, enabling order history or beta UI elements).
  - It is read by `server.js` on each request or on startup.  
  - It is modified automatically by `toggle-feature.yml` in CI so that branches like `dev` and `main` can have different feature exposure without changing code.

- **`orders.db`**  
  SQLite database file that stores orders on the VM filesystem. In Docker, this is persisted via a mounted volume so data survives container restarts and redeployments.

---

### 3.2 Backend Tests (Mocha + Chai)

**Location:** `coffeeProject/test/`

The backend test suite validates:

- Successful responses and status codes for:
  - `/coffees`
  - `/order`
  - `/orders`
  - `/checkout`
  - authentication endpoints  
- Basic validation logic (required fields, malformed requests)  
- Database interactions (orders being stored and retrieved correctly)  
- Expected behavior under test-friendly feature-flag configurations  

These tests run automatically as part of `continuous-integration.yml` and help ensure each change is safe to deploy.

---

### 3.3 Frontend (HTML/CSS/JS)

**Location:** `coffeeProject/public/`

The frontend is a static HTML/CSS/JS application served behind Nginx in the frontend container.

**HTML pages:**

- `index.html` – main coffee menu and ordering page  
- `login.html` – login UI  
- `checkout.html` – checkout flow page  
- `order.html` – order history dashboard  

**JavaScript:**

- `script.js` – fetches data from backend (`/coffees`, `/order`, `/orders`, `/checkout`), updates the UI, and interacts with feature flags (e.g., hiding/showing UI elements based on backend responses or flags).  
- `auth.js` – handles login and signup behavior against the backend authentication routes.

**Configuration:**

- `nginx.conf` – Nginx configuration used inside the frontend container to serve `public/` and, if needed, proxy API traffic.

The frontend primarily uses `fetch` calls to talk to the backend REST APIs, making it easy to exercise with OWASP ZAP and CI tests.

---

### 3.4 Nginx Configuration

- **Primary location (frontend container):** `coffeeProject/public/nginx.conf`  
- **Additional configs (optional):** `nginx/`

The Nginx configuration is responsible for:

- Serving static assets from `coffeeProject/public`  
- Defining the root directory and index document  
- Optionally proxying API requests to the backend container  
- Setting basic HTTP behavior (e.g., headers, timeouts) suitable for a containerized environment  

---

### 3.5 Docker Configuration

**Files:**

- **`coffeeProject/Dockerfile`** – Backend image:
  - Installs Node.js dependencies  
  - Copies backend code  
  - Exposes the backend port (e.g., 3000)  
  - Defines the command to start `server.js`

- **`coffeeProject/public/Dockerfile.frontend`** – Frontend image:
  - Uses Nginx as base image  
  - Copies static files and `nginx.conf`  
  - Exposes HTTP port (e.g., 80 or 8080)

- **`docker-compose.yml`** – Orchestrates both containers:
  - Backend service (Node.js + Express)  
  - Frontend service (Nginx)  
  - Bridge network for inter-container communication  
  - Volume to persist `orders.db` in the backend  

This design ensures builds are reproducible and the same images used in CI are also deployed in CD.

---

### 3.6 Ansible Automation

**Location:** `ansible/`

The Ansible playbooks define how the VM is provisioned, hardened, and how the containers are deployed.

- **`1-setup-runtime.yml`**
  - Updates apt cache  
  - Installs Docker, Docker Compose, Nginx, and other dependencies  
  - Ensures the Docker daemon is enabled and running  
  - Prepares directories for the application and Docker Compose file  

- **`2-deploy-coffee.yml`**
  - Copies `docker-compose.yml` and the application code from the repo to the VM  
  - Removes any stale or conflicting containers  
  - Runs `docker compose up -d --build` to rebuild and restart backend and frontend containers  
  - Performs a health check by calling the `/health` endpoint to verify successful deployment  

- **`update-security.yml`**
  - Applies OS-level security updates (safe upgrade)  
  - Configures UFW firewall to only allow required ports (e.g., 22, 80/8080, 3000)  
  - Installs and configures Fail2ban to protect SSH from brute-force attacks  

- **`hosts.ini`**
  - Defines target VM(s) for Ansible, including hostname/IP, SSH user, and Python interpreter.  
  - In CI/CD, a temporary inventory may be generated dynamically using GitHub Actions secrets.

---

## 4. System Architecture

### 4.1 Application Layer

- **Frontend:**  
  Static HTML/CSS/JS served by an Nginx container. Handles login, ordering, checkout, and displaying order history.

- **Backend:**  
  Node.js + Express application handling API requests, interacting with SQLite for persistence, applying feature flags, and exposing `/health`.

- **Database:**  
  SQLite (`orders.db`) stored on the VM filesystem and attached to the backend container as a volume.

### 4.2 Container Layer (Docker)

- Backend and frontend run as separate containers defined in `docker-compose.yml`.  
- Containers communicate over an internal Docker network.  
- A Docker volume persists the SQLite DB across container restarts.  
- Health checks can be performed on the backend container via `/health`.

### 4.3 Deployment Automation Layer (Ansible + GitHub Actions)

- GitHub Actions (CD) runs `run-ansible.yaml` on a self-hosted runner located on the VM or with SSH access to it.  
- Ansible playbooks (`1-setup-runtime.yml`, `2-deploy-coffee.yml`, `update-security.yml`) configure the OS, install Docker, deploy containers, and harden security.  
- SSH keys and inventory data are injected via GitHub Secrets to avoid storing credentials in the repository.

### 4.4 DevSecOps Layer

The system integrates multiple security and quality tools:

- **ESLint** – JavaScript linting and static analysis  
- **Mocha + Chai** – Unit tests for backend endpoints and behavior  
- **Gitleaks** – Scans for hard-coded secrets in the repository  
- **npm audit + Snyk** – Dependency vulnerability scanning  
- **Trivy** – Container image vulnerability scanning  
- **CycloneDX SBOM + Grype** – Software Bill of Materials and supply-chain vulnerability scanning  
- **OWASP ZAP Baseline** – DAST scan against the running application  

---

## 5. CI/CD Pipeline

![](images/Pipline2.drawio.png)


**Workflow files location:** `.github/workflows/`

### 5.1 `continuous-integration.yml`

Main CI workflow:

- **Trigger:** `push` and `pull_request` to primary branches (e.g., `main`, `dev`, `feature-*`)  
- **Steps:**
  - Checkout repository  
  - Install Node.js dependencies  
  - Run ESLint  
  - Run Mocha + Chai tests  
  - Run `npm audit`  
  - Build backend and frontend Docker images  
  - Optionally upload artifacts or reports  

### 5.2 `dockerfile-lint.yml`

- Uses Hadolint to lint Dockerfiles.  
- Prevents insecure or inefficient Dockerfile patterns from reaching CI/CD.

### 5.3 `feature-checkout.yml`

- Lighter CI workflow for feature branches.  
- Runs linting and basic build/test to provide quick feedback before merging.

### 5.4 `gitleaks.yml`

- Executes Gitleaks against the repository.  
- Detects accidental commits of secrets such as API keys, tokens, or passwords.

### 5.5 `lint.yml`

- Dedicated ESLint workflow.  
- Can be required by branch protection to enforce code style and basic correctness.

### 5.6 `run-ansible.yaml`

CD workflow for deployment:

- Sets up SSH using the private key stored in GitHub Secrets.  
- Generates an inventory file for Ansible.  
- Runs `ansible-playbook` on `1-setup-runtime.yml` and `2-deploy-coffee.yml` (and optionally `update-security.yml`).  
- Executes on a self-hosted runner that has access to the target VM.

### 5.7 `sbom.yml`

- Generates a CycloneDX SBOM for the built images.  
- Runs Grype against the SBOM to identify supply-chain vulnerabilities.  
- Can open or update a GitHub Issue summarizing findings.

### 5.8 `security.yml`

Aggregates application and container security checks:

- `npm audit` (dependency issues)  
- Snyk scan (if configured)  
- Trivy image scan (container vulnerabilities)  

### 5.9 `toggle-feature.yml`

- Automatically updates `config/feature_flags.json` based on branch or environment.  
- Allows features to be enabled on `dev` and disabled on `main`, for example, without code changes.  
- Commits the updated flag file so behavior is consistent with builds.

### 5.10 `zap-baseline.yml`

- Runs OWASP ZAP baseline scan against a live deployment of the app.  
- Performs unauthenticated DAST checks for common web vulnerabilities.  
- Generates an HTML or XML report summarizing findings.

---

## 6. Runtime Environment & Observability

- Backend and frontend run as Docker containers on the VM.  
- SQLite (`orders.db`) is persisted via a Docker volume mounted on the VM filesystem.  
- The `/health` endpoint exposes basic status and metadata, enabling:
  - Post-deployment verification in Ansible  
  - Simple smoke tests from CI or monitoring tools  
- Feature flags in `config/feature_flags.json` support hot-swapped UI and API behavior without redeployments.

---

## 7. Team Responsibilities and Technical Contributions

### 7.1 Ananya — CI/CD, Deployment, Security

- Implemented Ansible-based deployment workflow (`1-setup-runtime.yml`, `2-deploy-coffee.yml`)  
- Designed and refined CI workflows for building and testing Dockerized backend/frontend  
- Integrated SBOM generation using CycloneDX and Grype  
- Added Trivy scanning for container images  
- Set up Gitleaks for secret scanning  
- Implemented feature-flag automation via GitHub Actions  

**Key commits:**

- https://github.ncsu.edu/DevOpsProjectA3/A3-Coffee-DevOps/commit/71d6e5d549717f6b2656a7d5a55746274e49b717 
- https://github.ncsu.edu/DevOpsProjectA3/A3-Coffee-DevOps/pull/38/commits/f82ddbd38d20648b5bb78f345b73901acb607920
- https://github.ncsu.edu/DevOpsProjectA3/A3-Coffee-DevOps/commit/894584d957c9e3e3d4a1e0c31ed6f3908344b336

---

### 7.2 Archismita — System Hardening, Snyk, VM Setup

- Implemented OS patching and upgrades via Ansible  
- Configured UFW firewall rules for minimal necessary exposure  
- Integrated Fail2ban for SSH protection  
- Added Snyk scanning into CI flows  
- Worked on Ansible execution workflows and integration with GitHub Actions  

**Key commits:**

- https://github.ncsu.edu/DevOpsProjectA3/A3-Coffee-DevOps/commit/1d44ff20a1743aa5860eb1cfbdc8d875dc556651  
- https://github.ncsu.edu/DevOpsProjectA3/A3-Coffee-DevOps/commit/07935289d10772b6b704fcdd00aa1ecc1a2393ef  
- https://github.ncsu.edu/DevOpsProjectA3/A3-Coffee-DevOps/commit/d7637be18f266c829003c9387ee58473824ef133  

---

### 7.3 Avik — Linting, Database Integration, Docker Security, ZAP

- Created CI lint workflow for consistent JavaScript style and correctness  
- Supported SQLite database integration and data flow in the backend  
- Hardened Dockerfiles for backend and frontend  
- Integrated OWASP ZAP baseline scanning into the pipeline  

**Key commits:**

- https://github.ncsu.edu/DevOpsProjectA3/A3-Coffee-DevOps/commit/d5a90d0ba9e000164b6e502aa7dd8a9ca5f25625  
- https://github.ncsu.edu/DevOpsProjectA3/A3-Coffee-DevOps/commit/a23221b3a8fb676343492a9d24679047a95b82eb  
- https://github.ncsu.edu/DevOpsProjectA3/A3-Coffee-DevOps/commit/32d979c3181c6be79963dd01c60c26934b18d401  
- https://github.ncsu.edu/DevOpsProjectA3/A3-Coffee-DevOps/commit/9f73907e6e377b3d4fd210c4dff49cca5acfaab2  

---

## 8. Rubric Compliance

This README:

- Describes where **all code** lives (backend, frontend, DB, config).  
- Documents **all workflows** and where to find them under `.github/workflows/`.  
- Explains the **runtime environment**, **architecture**, and **automation** performed by Ansible.  
- References CI/CD pipeline diagrams and configuration files.  

