# Sprint Status Report 1 – CoffeeProject DevOps

## Accomplishments

## Archismita

### 1. Authentication APIs
- Implemented **Login** and **Signup** APIs using front-end JavaScript functions.
- Enabled localStorage-based persistence to maintain user session data after browser reload.
- Designed unit test cases for login and signup flows using Mocha and Chai, verifying:
  - Correct credential validation logic.
  - Proper handling of invalid inputs.
  - Successful updates to localStorage upon user signup and login.


---

### 2. Continuous Integration and Code Quality
- Integrated linting into the CI workflow to ensure coding standards are up to the mark.
- Enforced style and syntax checks automatically during pull requests to prevent bad merges.
- Improved developer feedback loop by surfacing linting errors directly within GitHub Actions logs.

---

### 3. Containerization
- Created a Dockerfile for the CoffeeProject application.
- Configured it to define all runtime dependencies, environment variables, and exposed ports.
- Enabled seamless Docker container builds across environments for consistent deployment and testing.

---

### 4. GitHub Actions CI Pipeline
- Configured a CI pipeline to automate project validation and container builds.
- Workflow includes:
  - **Automated testing** triggered on every push or PR.
  - **Linting checks** to enforce code quality prior to merging.
  - **Docker image build** executed only after successful test and lint stages.
- Improved project reliability by ensuring all changes pass through a standardized CI process before integration.

[Non-trivial Commit](https://github.ncsu.edu/DevOpsProjectA3/A3-Coffee-DevOps/commit/4a365ecd6468a831d70758c2ec404431ecc0c46e)

## Avik

### 1. Implemented Automated Linting and Security Checks via GitHub Actions

- Set up a new CI workflow (`.github/workflows/lint.yml`) that runs automated code quality checks on every push and pull request to the **main**, **dev**, or **feature-\*** branches.
- Added **ESLint** and **@eslint/js** to support modern configuration.
- Configured linting to run in the `coffeeProject/` subdirectory to ensure all JavaScript files are analyzed.
- Added a custom `eslint.config.js` file that sets the correct globals for **Node.js**, **browser**, and **Mocha** testing environments.
- Utilized a **self-hosted GitHub Actions runner** to execute the job.

---

### 2. Debugged and Stabilized CI/CD Pipeline Execution

- Resolved ESLint errors by creating `eslint.config.js`.
- Added `"type": "module"` in `package.json` to align module imports.
- Fixed missing dependency errors by adding `@eslint/js` to the `package.json` file within the `coffeeProject` directory.
- Solved address path issues by updating `lint.yml` to explicitly run `cd coffeeProject` before performing linting.
- Confirmed successful runner operation on both **feature** and **dev** branches with consistent results.

### 3. Implemented Automated Linting and Security Checks via GitHub Actions

- Set up a new CI workflow (`.github/workflows/lint.yml`) that runs automated code quality checks on every push and pull request to the **main**, **dev**, or **feature-\*** branches.
- Added **ESLint** and **@eslint/js** to support modern configuration.
- Configured linting to run in the `coffeeProject/` subdirectory to ensure all JavaScript files are analyzed.
- Added a custom `eslint.config.js` file that sets the correct globals for **Node.js**, **browser**, and **Mocha** testing environments.
- Utilized a **self-hosted GitHub Actions runner** to execute the job.

---

### 4. Debugged and Stabilized CI/CD Pipeline Execution

- Resolved ESLint errors by creating `eslint.config.js`.
- Added `"type": "module"` in `package.json` to align module imports.
- Fixed missing dependency errors by adding `@eslint/js` to the `package.json` file within the `coffeeProject` directory.
- Solved address path issues by updating `lint.yml` to explicitly run `cd coffeeProject` before performing linting.
- Confirmed successful runner operation on both **feature** and **dev** branches with consistent results.

[Commit](https://github.ncsu.edu/DevOpsProjectA3/A3-Coffee-DevOps/commit/01981c2a6291de46b4b0ec425491853f81911f35)

## Ananya

### 1. Implemented Checkout Feature
- Designed and developed the **checkout flow** on the Coffee app to handle cart items, form validation, and order confirmation.  
- Enhanced `index.html` and `script.js` to incorporate dynamic updates on the UI and client logic for smooth transaction flow.  
- Verified complete **end-to-end functionality** through manual and automated testing.

---

### 2. Backend Health and Service Monitoring
- Added a dedicated **`GET /health`** endpoint in `app.js` to check application status and uptime.  
- Modularized the **Express app** for use in automated testing and continuous deployment pipelines.

---

### 3. Automated Testing Integration
- Introduced **`test/app.test.js`** using **Mocha**, **Chai**, and **Supertest** to validate backend APIs and health responses.  
- Configured test execution with **`npm test`**, establishing automated quality checks as part of the CI process.

---

### 4. CI/CD Workflow Implementation
- Created and refined a **self-hosted GitHub Actions workflow** that installs dependencies, runs tests, and automatically detects the project directory.  
- Added intelligent fallback logic (`npm ci → npm install`) to ensure reliable CI across branches by preventing build failures due to lockfile mismatches.

---

### 5. Developer Tooling and DevOps Alignment
- Integrated **ESLint** (`npm run lint`) to enforce consistent coding standards across the team.  
- Regenerated and **version-locked dependencies** to align local and CI builds for reliable continuous delivery.  
- Improved **reproducibility** across different deployment environments.

---


[Representative Commit](https://github.ncsu.edu/DevOpsProjectA3/A3-Coffee-DevOps/commit/db51b1efd69e9202084e78bc2ded9a7c5e89ac79)



## Next Steps

### 1. Backend Enhancement
- Extend the checkout route with an **order persistence layer** (database integration).  
- Ensure successful transaction handling across both **API** and **UI** layers.

---

### 2. Testing Automation
- Develop **checkout-specific Mocha/Supertest test cases** for both frontend and backend flows.  
- Ensure robust **request–response validation** and full coverage of transaction scenarios.

---

### 3. CI/CD Improvements
- Enhance the **GitHub Actions pipeline** to automatically run tests on every push and pull request.  
- Integrate **Docker image scanning** for vulnerability detection and enable **automatic Docker image pushes** to **GHCR**.

---

### 4. Deployment Updates
- Update **Ansible playbooks** to verify checkout route setup.  
- Add **environment-specific configurations** and prepare for **staging deployment testing**.

---

### 5. Staging Deployment Setup
- Create a **dedicated staging environment** for containerized app testing.  
- Validate **full-stack integration** before the production rollout.

## Sprint Retrospective / Learnings

### What Worked Well
- CI/CD pipeline was implemented with **self-hosted GitHub Actions runners**, automating linting, testing, and builds.  
- **ESLint** and **Mocha** were used to catch errors and maintain consistent code quality across both frontend and backend.  
- Added a **/health** endpoint for deployment validation and monitoring.  
- Fixed **ESLint configuration** and **runner path** issues, ensuring the pipeline now runs successfully on every PR.  
- Added a **Dockerfile** under `coffeeProject/`, enabling successful container builds and reproducible deployments.

---

### What Didn’t Work
- Early CI failures occurred due to **runner misconfigurations**, missing dependencies, and inconsistent project paths.  
- **Lockfile** and version mismatches caused repeated dependency installation errors.  
- **Linting** failed initially due to misplaced configuration files and missing Node modules.  
- The **Checkout feature** initially lacked automated test coverage during integration.

---

### What Will Be Done Differently
- Keep `package.json` and `eslint.config.js` together to prevent path confusion.  
- Commit **lockfiles** consistently for reproducible builds.  
- Standardize **Node.js versions** and dependencies across all branches.  
- Add **automated deployment verification** and **feature-specific test coverage**.  
- Separate `app.js` and `server.js` to avoid port conflicts during test runs.  
- Expand modular **CI stages** for improved feedback and maintainability.





