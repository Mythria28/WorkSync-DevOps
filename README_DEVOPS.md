# WorkSync DevOps Team Project

This package contains the existing WorkSync MERN application plus DevOps configuration. The four tools are Git/GitHub, Docker, Jenkins and Kubernetes. Keep the original app files unless a team member is explicitly assigned to change them.

## Team allocation and dependency order

### Member 1 — Git and GitHub (start first)
1. Create one GitHub repository named `WorkSync-DevOps` and push the complete `WorkSync_Modular` folder contents to its root (not the outer folder).
2. Protect `main` if available. Create branches `dev/member-1-github`, `dev/member-2-docker`, `dev/member-3-jenkins`, `dev/member-4-kubernetes`.
3. Invite the other three members as collaborators. Each member clones the repository and checks out their own branch.
4. Teach team to commit only assigned files, push, and open a pull request into `main`. Review and merge each PR.
5. Evidence: repository page, branches, four commit histories, PRs and merge screenshots.

Member 1 can do all repository setup independently. Other members need the repo URL and branch names before pushing.

### Member 2 — Docker (after repo is created; can work in parallel with members 3/4)
Files: `docker/backend.Dockerfile`, `docker/frontend.Dockerfile`, `docker/nginx.conf`, `docker/docker-compose.yml`.
1. Install Docker Desktop and ensure its engine is running.
2. In the repository root, create a `.env` file containing `MONGO_URI=your_atlas_uri` and `JWT_SECRET=your_long_secret`. Never commit it.
3. Run `docker compose -f docker/docker-compose.yml up --build`.
4. Open `http://localhost:8080`. API is proxied through Nginx. Check `http://localhost:5000/` for backend health.
5. Stop with `docker compose -f docker/docker-compose.yml down`.
6. Commit only `docker/` files and relevant documentation to your branch; open a PR.

### Member 3 — Jenkins (pipeline can be authored in parallel; image stage depends on member 2 Docker files)
File: `Jenkinsfile`.
1. Install/run Jenkins and ensure the Jenkins agent has Node.js, npm, Git and Docker CLI/daemon access. Configure tools/PATH as required by your OS.
2. Create a Pipeline job. Prefer “Pipeline script from SCM”, select Git, enter repository URL and branch `main`.
3. Ensure the Jenkins agent can run Docker commands. Do not put Atlas URI or JWT secret in the Jenkinsfile.
4. Push a small commit to GitHub and run the job. Pipeline checks backend JavaScript syntax, installs/builds frontend, and builds both Docker images.
5. If your Jenkins agent is Windows, change `sh` steps to equivalent `bat` commands or use a Linux agent.
6. Commit `Jenkinsfile` and documentation in your branch; open a PR.

### Member 4 — Kubernetes (manifests can be authored in parallel; deployment depends on member 2 images)
Files: `kubernetes/*.yaml`.
1. Install kubectl and Minikube. Start cluster: `minikube start`.
2. Build images into Minikube's Docker environment: `minikube image build -t worksync-backend:dev -f docker/backend.Dockerfile .` and similarly `minikube image build -t worksync-frontend:dev -f docker/frontend.Dockerfile --build-arg VITE_API_URL=/api .`.
3. Create namespace: `kubectl apply -f kubernetes/namespace.yaml`.
4. Create a Kubernetes Secret without saving credentials in Git: `kubectl create secret generic worksync-secrets -n worksync --from-literal=mongo-uri='YOUR_ATLAS_URI' --from-literal=jwt-secret='YOUR_LONG_SECRET'`.
5. Apply storage and workloads: `kubectl apply -f kubernetes/backend-pvc.yaml -f kubernetes/backend-deployment.yaml -f kubernetes/backend-service.yaml -f kubernetes/frontend-deployment.yaml -f kubernetes/frontend-service.yaml`.
6. Check: `kubectl get pods,svc -n worksync`. Open with `minikube service worksync-frontend -n worksync`.
7. Commit `kubernetes/` manifests and documentation in your branch; open a PR.

## Integration order
1. Member 1 creates repo/branches.
2. Members 2, 3 and 4 work in parallel on separate folders.
3. Merge Docker files first. Merge Jenkinsfile and Kubernetes manifests after review.
4. Member 3 reruns Jenkins pipeline on the integrated `main` branch.
5. Member 4 builds the final images and deploys to Minikube.
6. All members verify WorkSync login, project pages and API access.

## Important notes
- Existing app uses MongoDB Atlas. Keep the URI in local `.env` or Kubernetes Secret only.
- Docker Compose stores uploaded files in a named volume. Kubernetes uses a PVC for uploads.
- MongoDB Atlas must allow network access from the machine/cluster used for the demo.
- Jenkinsfile uses Linux `sh` steps. On Windows Jenkins agents, use a Linux agent or translate steps to `bat`.
- Kubernetes image names must match the names in the manifests. `minikube image build` loads images into the local cluster.
- The Kubernetes frontend Nginx config proxies `/api` to the backend service name. Do not change that service name without updating `docker/nginx.conf`.
- Do not commit `.env`, credentials, `node_modules`, build output, or uploaded private files.

## Demo evidence checklist
- GitHub: each member's branch, commits and pull request.
- Docker: `docker compose ps` and WorkSync in browser.
- Jenkins: successful pipeline stage view and console output.
- Kubernetes: `kubectl get pods,svc -n worksync` and WorkSync opened through Minikube.
