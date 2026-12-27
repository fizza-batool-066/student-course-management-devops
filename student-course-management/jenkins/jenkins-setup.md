# Jenkins CI/CD Setup Guide

## Required Plugins
- Pipeline
- Docker Pipeline
- SSH Agent Plugin
- Credentials Binding Plugin
- SonarQube Scanner (optional, for `SonarQube & Security Scan` stage)

## Required Credentials (Manage Jenkins -> Credentials)
1. `docker-hub-username` — Secret text containing your Docker Hub username.
2. `docker-hub-credentials` — Username with password (Docker Hub access token).
3. `aws-ec2-host` — Secret text containing your EC2 Elastic IP.
4. `aws-ec2-ssh-key` — SSH Username with private key (`ubuntu` + `.pem` key).

## Enabling Trivy & SonarQube Stages
Set `ENABLE_SECURITY = 'true'` in the `environment` block of `Jenkinsfile` once Trivy and SonarQube Server are configured on your Jenkins agent.
