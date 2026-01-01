## **1\. Introduction / Problem Statement / Motivation**

Devops Coffee project was initially an application based on [Node.j](http://node.js)s and manual testing and simple deployments sufficed. But as we later added more features including the entire order process, checkout, order history supported by the database, and feature flags, the system became difficult to debug. This proved the need to automate validation.

We primarily aimed at having an automated CI/CD pipeline to check and enhance the quality of our code, detect problems early, and have QA deployments. We have used Ansible to set up and configure virtual machines, Docker to provide consistency, and GitHub Actions to provide continuous integration. Together, these tools can be used to repeat and predict the linting, testing, scanning, building, and deployment of the application.

The application of DevOps principles, including automated checks, containerization, and infrastructure as code, allowed transitioning the existing manual workflow to an automated one. Some initial UI and backend development is still necessary, but this stage has managed to establish a robust DevOps infrastructure that minimizes human effort and maintains development, testing, and production environments at par.

There are three depths of DevOps that are being implemented wholly in our project: Testing Environment, Build Environment, and Provisioning. Our depth of testing is robust, automated linting, unit tests, security scans, secret scans, ZAP DAST, and SBOM generation. The build depth is achieved by means of reproducible Docker based builds of both frontend and backend as a part of CI. Lastly, the completion of provisioning is achieved by utilizing Ansible to automate the installation of VM, OS patches, the installation and deployment of Docker, as well as security hardening forming a dependable end-to-end CI/CD pipeline.

## **2\. Summarized Accomplishments**

- End-to-end CI/CD pipeline using GitHub Actions, Docker, and Ansible.
- Dockerized backend (Node.js) and frontend (NGINX) for consistent builds and runtime environments.
- Unit tests, security scanning and linting are all part of an automated testing
- Using GitHub Actions, automated feature-flag toggling was added to enable and disable features during builds.
- Automated VM configuration including OS patching and runtime setup.
- On push and PR events deployment triggered.
- Consistent, idempotent deployments using Docker Compose via Ansible.
- SBOM generation and SBOM-based vulnerability scanning (CycloneDX + Grype).
- Gitleaks and Trivy secrets and container scanners, respectively.
- Automated DAST with OWASP ZAP base scan against deployed application.

## **3\. Technical Approach: Updated Pipeline Figure**

![](images/Pipline2.drawio.png)

Figure X shows our updated pipeline, illustrating the flow from code commit, CI steps, artifact generation, to CD execution on the remote VM.

## **4\. Technical Approach: Description of Pipeline**

### **4.1. Source Control & Workflow Triggers**

CI workflow would be triggered automatically if any push or pull request is made to main, dev and feature-\* branches. Such events will trigger a complete validation process which include linting, testing, security checks, Docker builds and deployment that will ensure that each code change makes it to the integration or production environment.

GitHub Actions has built-in job orchestration, Node dependencies caching, environment variable injection (e.g., NODE_ENV=test), and secure storage of secrets such as the VM SSH key.

### **4.2. Continuous Integration Pipeline (CI)**

The CI pipeline consists of multiple automated phases designed to catch issues early:

### **4.2.1 Linting & Static Analysis**

The workflow is used with ESLint to check the syntax, style, and unused variables, undefined globals, and anti-patterns of JavaScript. This maintains uniform code standards in the team.

### **4.2.2 Automated Unit Tests**

The tests are run in the test environment on Mocha and Chai.

The app identifies test mode and temporarily disables some feature-flags. This renders the test suite flag-agnostic. The tests confirm that the significant API endpoints (/coffees, /health, /orders, /order, /checkout) work correctly and that the logic in the back end, input validation, and database work correctly.

### **4.2.3 Security Scanning**

The project uses several security scanners such as npm audit to detect dependency vulnerabilities (non-blocking; advisory reporting),Snyk (snyk test -severity-threshold=high) to detect dependency issues that can fail to build on high severity findings, OWASP ZAP, and generates SBOM and Trivy image scan to identify container-level vulnerabilities. Combined, these checks bring forward dangerous dependencies and images at the early stages of the CI process.

### **4.2.4 Feature Flag Automation**

The characteristic feature of the pipeline is the feature flag stage that toggles runtime behavior without altering the code. The flags are stored into a JSON file - **config/feature_flags.json.**

Based on branch context, feature flags are updated automatically. GitHub Actions uses js to modify this JSON file and commits the updated version back into the repository. Backend reloads this file on every request, which enables runtime switching without requiring redeployment.

### **4.2.5 Deterministic Docker Builds**

Once linting, tests, and feature flag GitHub action passes and Docker images for both backend and frontend are built:

- **Backend** would consist of [Node.js](http://node.js), Express, SQLite
- **Frontend** would be deployed on NGINX-based static UI.

These builds are deterministically cached and multi-stage Dockerfiles are reproducible, so every build is the same. This removes drift of the environment and ensures that the environment used in testing is the same environment that would be deployed.

## **4.3. Continuous Deployment Pipeline (CD)**

While CI ensures correctness, CD ensures consistent deployment across environments.

### **4.3.1 Deployment Trigger**

The CD pipeline would triggered on any push made on main, dev, feature-\*\* branches. This job runs on a self-hosted runner inside the VM environment, allowing direct access to Docker and SSH.

### **4.3.2 Secure SSH Authentication**

GitHub Secrets store: **SSH_KEY, VM_USER, VM_HOST**  

An ansible inventory file is created during deployment. Through SSH keys which are stored in GitHub secrets the runner is authenticated eliminating the need for manual password access.

## **4.4. Infrastructure Automation with Ansible**

Deployment uses Ansible playbooks that define the runtime environment and configuration of the VM as code.

### **4.4.1 Runtime Setup Playbook (1-setup-runtime.yml)**

This initializes the VM with:

- OS upgrades
- Docker installation
- Node runtime
- System security configs
- Required directories & permissions

This ensures a clean baseline environment every time the VM is provisioned.

### **4.4.2 Deployment Playbook (2-deploy-coffee.yml)**

This playbook:

- Pulls the latest repo contents
- Copies updated feature_flags.json
- Builds and runs Docker containers directly on the VM
- Restarts backend and frontend containers
- Verifies service availability

This guarantees that each deployment uses the most recent CI tested Docker image and that both components (NGINX and Node backend) deploy in a consistent, predictable way.

### **4.4.3 Security Hardening Playbook (update-security.yml)**

To address DevSecOps requirements, Ansible also performs:

- OS-level patching
- UFW firewall rule configuration
- Fail2ban installation
- Automatic remediation of container related security warnings

This ensures the system remains secure post-deployment and aligns with DevOps security best practices.

## **4.5. Runtime Environment & Observability**

The application is deployed in containers in Docker on the virtual machine. Feature flags are also dynamically updateable, so you do not have to restart anything, changes will be reflected instantly. It has a /health endpoint which you can call to get the version, the uptime, whether everything is working, and the time. This is used in our CI/CD pipeline in order to ensure that deployments actually occurred.

To have a long-term repository of order history, we are storing directly on the filesystem of the VM, using SQLite. The backend will be configured to verify the input, discard any suspicious or malicious requests, and maintain a log in case something fails in the process.

## **4.6. Summary**

In general, we automate our pipeline, which includes code verification, environment provisioning, Dockerized code builds, deployments, and runtime feature switches. It is a complete reproducible and secure end-to-end process that eliminates manual errors and accelerates the development process. Consequently, the Coffee Project has a highly maintained code quality and the deployment experience is expected to be reliable to the entire community of contributors.

## **5\. Use of Generative AI (ChatGPT)**

We used ChatGPT to assist with debugging Dockerfile issues, clarifying Ansible syntax, and reviewing CI/CD YAML configurations. ChatGPT was also used to refine documentation wording, but all implementation decisions and final configurations were determined by the team.

## **6\. Retrospective: What Worked Well**

- Docker containerization is very important because it minimizes the discrepancies in environments.
- GitHub Actions self-hosted runners were predictable to run.
- Ansible guaranteed configuration and drift of VMs.

## **7\. Retrospective: What Didn't Work**

- Premature pipeline failure as a result of version mismatch in Node.js.
- The problem with versioning of VM docker-compose led to a crash of deployment.
- SSH configuration and permissions were subject to several debugging steps.

## **8\. Retrospective: What We Would Do Differently**

- Introduce infrastructure-as-code (Terraform) earlier.
- Divide the pipeline into reusable workflow templates of GitHub Actions.
- Ensure that you use Docker Build as opposed to legacy builder.
- Introduce automated integration and canary deployments.

## **9\. Who Did What (Team Responsibilities)**

**Member A (Ananya):** Containerization, Dockerfile optimization, build pipeline stabilization  
**Member B (Archismita):** Security hardening, OS patching automation, VM provisioning.  
**Member C (Avik):** Feature development, environment configuration, testing integration.

## **10\. Security Extra Credit**

We have installed a multi-layer security stack in the entire project. On the OS side, we are hardening the machine with Ansible playbooks, patching, applying UFW firewall rules, and with Fail2ban to protect the service. To the application, the CI pipeline will run npm audit or Snyk to identify dependency vulnerabilities and lint rules to identify unsafe patterns and a series of automated tests to ensure the API is hardened to bad input. These checks automatically run every push or pull request with GitHub Actions and therefore the runtime remains consistently secure and we can demonstrate improvement with each deployment.

Also Gitleaks searches hard coded secrets, OWASP ZAP scans the deployed application to reveal common web app vulnerabilities in its baseline, and our own SBOM workflow (CycloneDX and Grype) provides an up-to-date view of image vulnerabilities- and also opens up a GitHub issue with the results.

## **11\. Links to 3 Technical Commits per Person**

Archismita - [Github workflow to run Ansible playbooks](https://github.ncsu.edu/DevOpsProjectA3/A3-Coffee-DevOps/commit/1d44ff20a1743aa5860eb1cfbdc8d875dc556651), [Ansible playbook for OS patching and upgrades](https://github.ncsu.edu/DevOpsProjectA3/A3-Coffee-DevOps/commit/07935289d10772b6b704fcdd00aa1ecc1a2393ef) ,

[Workflow for Snyk scan](https://github.ncsu.edu/DevOpsProjectA3/A3-Coffee-DevOps/commit/d7637be18f266c829003c9387ee58473824ef133)

Ananya - [Ansible Coffee Deployment App](https://github.ncsu.edu/DevOpsProjectA3/A3-Coffee-DevOps/commit/71d6e5d549717f6b2656a7d5a55746274e49b717) , [2 Security features-SBOM & GItleaks](https://github.ncsu.edu/DevOpsProjectA3/A3-Coffee-DevOps/pull/38/commits/f82ddbd38d20648b5bb78f345b73901acb607920), [Security- Trivy scan, Github workflow for docker and tests](https://github.ncsu.edu/DevOpsProjectA3/A3-Coffee-DevOps/commit/894584d957c9e3e3d4a1e0c31ed6f3908344b336)

Avik - [CI - Linting and Security Scan](https://github.ncsu.edu/DevOpsProjectA3/A3-Coffee-DevOps/commit/d5a90d0ba9e000164b6e502aa7dd8a9ca5f25625) , [Dockerfile Security Lint](https://github.ncsu.edu/DevOpsProjectA3/A3-Coffee-DevOps/commit/a23221b3a8fb676343492a9d24679047a95b82eb), [Database-Integration](https://github.ncsu.edu/DevOpsProjectA3/A3-Coffee-DevOps/commit/32d979c3181c6be79963dd01c60c26934b18d401), [OWASP ZAP Baseline Scan](https://github.ncsu.edu/DevOpsProjectA3/A3-Coffee-DevOps/commit/9f73907e6e377b3d4fd210c4dff49cca5acfaab2)
