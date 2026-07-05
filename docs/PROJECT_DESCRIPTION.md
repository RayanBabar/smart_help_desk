# Smart HelpDesk System

**A Role-Based Complaint Management Web Application**

## What This Is

Smart HelpDesk System is a web-based application that replaces manual, paper- or email-based complaint reporting with a centralized digital dashboard for logging, assigning, and resolving institutional technical issues in real time.

It's built for environments like a university department or corporate office — anywhere people need to report problems (a broken lab PC, a network outage, a software issue) and someone needs to track those reports through to resolution instead of losing them in inboxes or hallway conversations.

The project is being developed as a final-year Computer Science project at the University of Sahiwal.

## The Problem It Solves

In a manual setup, reporting an issue means physically finding someone or sending an unstructured email. That creates two core problems:

- **No tracking.** Complaints get misplaced, forgotten, or delayed, and the person who reported the issue has no visibility into whether — or when — it will be resolved.
- **No access control.** Without clearly separated roles, anyone could accidentally (or deliberately) alter or resolve someone else's ticket, undermining trust in the system.

Smart HelpDesk solves both by giving every ticket a permanent, trackable record and enforcing **Role-Based Access Control (RBAC)** server-side, so permissions can't be bypassed no matter what the client sends.

## Who Uses It

The system has three distinct roles, each with its own view and permissions:

| Role | What they do |
|---|---|
| **User** | Submits tickets describing an issue and tracks their own tickets' status. Cannot see or act on anyone else's tickets. |
| **Staff** | Works the tickets assigned to them — updates status (Pending → In Progress → Resolved) as they make progress. |
| **Admin** | Sees every ticket across the institution, assigns tickets to Staff, manages users, and oversees the whole queue. |

## Core Features

- Secure signup/login with hashed passwords and session/JWT-based authentication
- Ticket submission with title, description, category, and priority
- A personal ticket list for Users, with live status and a full status-history timeline
- A centralized Admin dashboard to view, filter, search, and assign every ticket in the system
- A focused Staff worklist for updating assigned tickets
- Server-side RBAC enforced on every request — role permissions can't be bypassed through the UI
- A relational schema (users, roles, tickets, status history) with full audit trail of who changed what and when

## What It Deliberately Doesn't Include (Yet)

This release is scoped tightly so it can be built and validated in six weeks. Explicitly out of scope for now: live email/SMS notifications, real-time WebSocket push updates, multi-factor authentication, third-party helpdesk integrations, and analytics/reporting dashboards. The database schema is designed so all of these can be layered on in future iterations without a redesign.

## How It's Built

| Layer | Technology |
|---|---|
| Frontend & Backend | Next.js (App Router) — one project, no separate servers |
| Styling | Tailwind CSS |
| Database | SQLite, via `better-sqlite3` |
| Auth & Security | bcrypt (password hashing), JSON Web Tokens |
| Dev Tools | Visual Studio Code, Postman, DB Browser for SQLite |
| Hosting | A persistent-server platform (e.g., Render or Railway), since SQLite requires a persistent file system |

SQLite was chosen specifically to remove the overhead of installing and administering a separate database server — the entire database lives in one file that the app reads and writes directly, which also keeps deployment simple for a project of this scale.

## Project Documents

This description sits alongside a few other project artifacts:

- **`Smart_HelpDesk_Implementation_Plan_Scope.docx`** — the detailed week-by-week implementation plan and full in/out-of-scope breakdown
- **`DESIGN.md`** — the visual design system (colors, typography, spacing, components) used to keep the UI consistent
- **`stitch_screen_prompts.md`** — screen-by-screen prompts for generating the UI in Google Stitch

## Status

Currently in the design/planning phase — the requirements, database schema, and visual design system are being finalized ahead of a six-week build (see the Implementation Plan for the full timeline).
