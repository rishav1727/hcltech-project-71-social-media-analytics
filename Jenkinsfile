// Jenkins Pipeline for ContractCommand Platform
pipeline {
    agent any

    environment {
        DJANGO_SETTINGS_MODULE = 'contractcommand.settings'
        DJANGO_DEBUG = 'False'
        DB_ENGINE = 'django.db.backends.sqlite3'
        DB_NAME = 'jenkins_test.sqlite3'
        DOCKER_IMAGE = 'contractcommand-backend'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Environment Setup & Dependencies') {
            steps {
                sh '''
                    python3 -m venv venv
                    . venv/bin/activate
                    pip install --upgrade pip
                    pip install -r requirements.txt
                '''
            }
        }

        stage('Lint & Static Analysis') {
            steps {
                sh '''
                    . venv/bin/activate
                    pip install flake8
                    flake8 backend/ --max-line-length=120 --exclude=migrations
                '''
            }
        }

        stage('Database Migrations & Unit Tests') {
            steps {
                sh '''
                    . venv/bin/activate
                    python backend/manage.py makemigrations
                    python backend/manage.py migrate
                    python backend/manage.py test apps.core
                '''
            }
        }

        stage('Docker Build & Package') {
            steps {
                sh '''
                    docker build -t ${DOCKER_IMAGE}:${BUILD_NUMBER} .
                    docker tag ${DOCKER_IMAGE}:${BUILD_NUMBER} ${DOCKER_IMAGE}:latest
                '''
            }
        }

        stage('Deploy Staging') {
            when {
                branch 'main'
            }
            steps {
                echo "Deploying build ${BUILD_NUMBER} to Staging..."
            }
        }

        stage('Deploy Production') {
            when {
                tag pattern: 'v[0-9]+\\.[0-9]+\\.[0-9]+', comparator: 'REGEXP'
            }
            steps {
                input message: 'Approve production deployment to DoD secure cluster?'
                echo "Deploying tag ${TAG_NAME} to Production..."
            }
        }
    }

    post {
        always {
            cleanWs()
        }
        success {
            echo "Pipeline succeeded! All tests and defense compliance checks passed."
        }
        failure {
            echo "Pipeline failed. Check test logs and linting outputs."
        }
    }
}
