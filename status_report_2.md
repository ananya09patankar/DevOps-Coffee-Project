# Sprint Status Report 2 – CoffeeProject DevOps

## Accomplishments

## **Ananya**

### **1\. Full Containerization & Build Stabilization (Frontend + Backend)**

- Containerized both frontend (NGINX) and backend (Node.js) using optimized Dockerfiles. Fixed issues during the build stage (ES module errors, package-lock.json drift) for deterministic builds.

- Ensured backend builds succeed in Docker on the VM by resolving npm lockfile mismatches, dependency drift, and Node.js version inconsistencies.

- Streamlined Docker build context so frontend and backend source copy correctly during Docker Compose builds. Now, both environments are cleanly, reproducibly containerized.

### **2\. Automated Deployment Pipeline (GitHub Actions + Ansible)**

- Built a full production-ready CD pipeline: GitHub Actions triggers an Ansible playbook that deploys the app to the VM.

- The Ansible workflow now:
  - Creates an isolated app directory.
  - Copies frontend build, backend project, and NGINX config files.
  - Runs docker compose up --build on the VM.
  - Performs backend health checks.

[Commit Reference](https://github.ncsu.edu/DevOpsProjectA3/A3-Coffee-DevOps/commit/71d6e5d549717f6b2656a7d5a55746274e49b717)

---

## **Archismita**

### **1\. Security Hardening & OS Patching Automation (Ansible Playbook + VM Setup)**

- Built an Ansible security workflow---safe OS patching, package upgrades, firewall hardening (UFW) on the target VM, with proper apt cache handling, firewall allowlisting (ports 22/80/8080/3000), and robust baseline protection.
- Configured the remote VM for DevOps automation: enabled SSH key--based access, inventory grouping, privilege escalation, and other prep for seamless Ansible runs.
- Made non-interactive OS patching possible by stabilizing sudo behavior and prepping the server for true infrastructure-as-code management.

### **2\. Containerized Ansible Execution**

- Containerized the entire Ansible environment with a custom Docker image bundling Ansible, dependencies, SSH config, etc.---ending host-level inconsistency and smoothing CI/local security patching.
- Reproducible security patching can now run from any machine or CI pipeline --- mounting inventory and keys inside the container for seamless, consistent security runs across every environment.

[Commit Reference](https://github.ncsu.edu/DevOpsProjectA3/A3-Coffee-DevOps/commit/07935289d10772b6b704fcdd00aa1ecc1a2393ef)

---

## **Avik**

### **1\. Ansible Automation Work Implemented**

- Ansible docker image is created to avoid installing ansible on host and ensure consistent execution

- Project directory along with SSH keys were mounted inside a docker container for simple and seamless provisioning

- 1-setup-runtime.yml file contains ansible code to automate VM configuration:
  - Systems dependencies such as git,curl, docker,io, ngnix and python3-pip are being installed
  - Enabled Docker service
  - Due to the limitations of the VCL plugin, Docker Compose was installed  using pip3.
  - Docker-compose.yml was deployed and /opt/coffee-app was created.
- SSH authentication issues were resolved by adjusting SSH config and mounting keys correctly from local machine to the docker container

### **2\. Docker Image Build Automation**

- GitHub Actions was created to automatically create Docker images whenever coffeeProject/. is modified.
- Ensured workflow compatibility with the self-hosted VCL runner.
- Node.js build problems were resolved by modifying:
  - "type": usage of "module"
  - Keeping ESLint configuration in account
  - Handling directory paths within GitHub Action
- Consistent builds on the dev, main, and feature/\* branches were confirmed.

[Commit Reference](https://github.ncsu.edu/DevOpsProjectA3/A3-Coffee-DevOps/commit/67c2032a34191c39cdd672af854844749d649cde)

---

## **Next Steps & Recommendations**

### **1\. DevSecOps Integrations**

- Integrate Trivy for container image vulnerability scans in CI.
- Add npm audit or Snyk for Node.js dependency checking.
- Enable GitHub Advanced Security features (CodeQL, secret scanning) for early detection of unsafe patterns.
- Automate policy checks---block merges if critical vulnerabilities are found.

### **2\. Order Flow Completion**

- Implement order persistence (SQLite or similar lightweight DB).
- Improve error handling for failed transactions and retry conditions.
- Build Mocha + Supertest suites for order workflows.

### **3\. Pipeline Hardening**

- Add branch-specific test stages (checkout, API, UI tests).
- Introduce Node version matrix testing (Node 20 vs Node 22).
- Add npm module caching to cut CI build times.

### **4\. Deployment & Configuration Automation**

- Extend Ansible to cover auto service restarts, health-checks, Node environment setup.
- Use environment-specific vars for dev, staging, prod.

### **5\.  Staging Environment Validation**

- Build a dedicated containerized staging environment.
- Validate CI-to-staging flow (lint → test → build → push → deploy).
- Perform automated smoke tests against staging deployments.

---

## **Sprint Retrospective**

### **What Worked Well**

- CI/CD pipeline stabilized after aligning Node.js, ESLint configs, and lockfiles.

- Health endpoint + modular structure improved test automation and deployment verification.

- OS patching work ensured a secure, up-to-date environment for the self-hosted runner.

- Automated provisioning of VCL after identifying the issues with given VM **\"csc519-104-host.csc.ncsu.edu\"**
- Docker image build pipeline triggers correctly on every update to coffeeProject/.

### **What Didn't Work**

- The original VM had heavy permission restrictions (blocked sudo) causing repeat failures, blocked system upgrades, Docker, Node setup.
- Frequent early CI failures from ES modules, lint rules, and inconsistent lockfiles.
- VCL limitations (missing docker-compose plugin, low disk space, corrupted packages) caused repeated failures.
- Due to incorrect mounts and missing user groups, SSH access and Ansible permission issues slowed progress.

### **Improvements for Next Sprint**

- Use VMs with proper admin/OS-level access for system configuration (as with switch to VCL).
- Standardize dependency versions, commit lockfiles consistently.
- Keep config files tightly scoped and colocated (ESLint, package.json, workflow YAMLs).
- Modularize CI further, isolating stages for easier debugging.
- To make the playbook more organized, reusable, and manageable, use modular Ansible roles.
