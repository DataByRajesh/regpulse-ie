# Data Model

RegPulse IE uses PostgreSQL through Prisma for local, test, Preview and Production environments. Enum-like workflow values are stored as text and normalised through TypeScript rule modules, Zod validation paths and central display labels.

## Core Models

The foundation includes users, domains, obligations, controls, control mappings, evidence requirements and audit events. Controls link to obligations through explicit mapping records so coverage can be reported as full, partial or supporting.

## Evidence and Assessments

Sprint 2 added evidence requests, submissions, reviews, assessment evidence links, assessment findings and extended control assessment fields for period, submission, approval and management response.

Seed scenarios include draft, requested, due-soon, overdue, submitted, under-review, rejected, resubmitted, approved and expired evidence, plus draft, submitted and approved assessment cases with findings.

## Resilience and Risk

Sprint 3 added scalar-linked models for compliance gaps, remediation actions, gap evidence, gap reviews, ICT incidents, incident controls, incident actions, incident evidence, third-party providers, services, service controls, service evidence and third-party reviews. Links retain source IDs for auditability and are joined in query helpers for the demo UI and Sprint 4 reports.

## Cloud Hardening

Cloud Phase 2 added portfolio-safe identity fields, session storage, evidence file metadata and storage adapter support. Binary evidence is stored through the configured adapter: local filesystem for local/test and private Vercel Blob for cloud environments.
