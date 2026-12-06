# VulnTrack – Application Security Scanning Platform

VulnTrack is a Software Composition Analysis (SCA) platform that helps developers identify and understand security vulnerabilities in their application's third-party dependencies.

Modern applications rely on numerous open-source libraries and packages. Some of these dependencies may contain known security vulnerabilities that can expose applications to potential risks. VulnTrack aims to simplify the process of identifying, tracking, and managing these vulnerabilities.

## Features

- **Project Management:** Register and manage multiple software projects.
- **Dependency Scanning:** Upload dependency files and analyze the packages used in your applications.
- **Vulnerability Detection:** Identify known security vulnerabilities in dependencies using vulnerability databases such as OSV.
- **Security Reports:** View detailed reports containing vulnerable packages, severity levels, affected versions, and available fixes.
- **Vulnerability Tracking:** Track findings and manage their status, including open, resolved, and accepted risks.
- **Dependency Inventory:** View and manage information about project dependencies.
- **Scan History:** Maintain previous scan results and compare changes in project security over time.
- **Remediation Guidance:** Get recommendations for updating vulnerable dependencies to patched versions.

## Supported Dependency Files

The platform aims to support dependency files from multiple ecosystems, including:

- `package-lock.json`
- `pnpm-lock.yaml`
- `yarn.lock`
- `requirements.txt`
  
Note:Currently developing for package-lock.json

## Technology Stack

- **Frontend:** React.js, TypeScript
- **Backend:** Node.js, Express.js, TypeScript
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Background Jobs:** BullMQ, Redis
- **Vulnerability Database:** OSV API

## Project Goal

The goal of VulnTrack is to provide developers with a centralized platform to understand their application's dependency security, identify potential risks, and take appropriate steps to resolve known vulnerabilities.

