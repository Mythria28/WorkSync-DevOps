pipeline {
 agent any
 options { timestamps(); disableConcurrentBuilds() }
 stages {
  stage('Checkout') { steps { checkout scm } }
  stage('Backend syntax check') { steps { dir('backend') { sh 'node --check server.js'; sh 'find routes middleware models -name "*.js" -print0 | xargs -0 -n1 node --check' } } }
  stage('Frontend build') { steps { dir('frontend') { sh 'npm install'; sh 'npm run build' } } }
  stage('Build Docker images') { steps { sh 'docker build -f docker/backend.Dockerfile -t worksync-backend:${BUILD_NUMBER} .'; sh 'docker build -f docker/frontend.Dockerfile --build-arg VITE_API_URL=/api -t worksync-frontend:${BUILD_NUMBER} .' } }
 }
 post { success { echo 'WorkSync CI pipeline passed.' }; failure { echo 'Pipeline failed. Check stage logs.' }; always { echo 'Pipeline finished.' } }
}
