# User Manual — Smart HelpDesk System

This user manual outlines the features, role workflows, interface guidelines, and administrative controls of the Smart HelpDesk IT Management System.

---

## 1. Product Overview

The **Smart HelpDesk System** is a full-stack ticketing tool designed to streamline IT support requests, hardware provisions, software licensing, and account access issues within institutions. 

The application utilizes Role-Based Access Control (RBAC) to enforce workflows for three distinct profiles: **Students (Users)**, **IT Tech Support (Staff)**, and **IT Administrators**.

---

## 2. Authentication & Roles

Upon initial startup, the database is cleared of test data and seeded with a single master administrator account.

| Profile Role | Login Email | Initial Password | Registration Workflow |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@gmail.com` | `admin123` | Pre-seeded on initial run. |
| **IT Staff** | *Set by Admin* | *Set by Admin* | Created exclusively by the Admin inside the Users Directory page. |
| **Student (User)** | *Self-Register* | *Self-Set* | Can register publicly on the `/signup` screen. |

### Session Policies
- **HTTP-Only Cookies**: User authentication utilizes secure JSON Web Tokens (JWT) stored in http-only cookies (`auth_token`), preventing script-based token theft (XSS protection).
- **Automatic Path Protection**: Navigating to dashboard folders without matching credentials redirects users to `/login` or `/unauthorized` automatically.

---

## 3. Role-Based Workflows

### 3.1 Student (User) Workflow
Students submit support tickets, review update histories, and manage settings.

1. **Dashboard (`/user/dashboard`)**:
   - Shows active and resolved tickets logged by the student.
   - Filter tickets by category, priority, or search by text.
2. **Submit a Ticket (`/user/submit`)**:
   - Enter ticket title and description.
   - Select Category (Hardware, Network, Software, Account Access, Other) and Priority (Low, Medium, High).
   - **Upload Attachments (Optional)**: Click the dashed file drop-box to attach documents or images (up to 5MB).
   - Click "Submit Ticket" to route the item to the unassigned ticket queue.
3. **View Status History (`/user/ticket/[id]`)**:
   - View ticket summaries, notes, and dynamic download links for submitted attachments.
   - Displays a vertical progress timeline logging the date, time, status changes, and technician comments.

---

### 3.2 IT Staff Workflow
Support technicians review assigned queues, update statuses, and log notes.

1. **Dashboard (`/staff/dashboard`)**:
   - Lists support tickets specifically assigned to them.
   - Filter tickets by status (Pending, In Progress, Resolved).
   - Change status inline using the status dropdown menu.
2. **Update Status (`/staff/ticket/[id]/status`)**:
   - Click on any assigned ticket to view full descriptions and download attachments.
   - Select a new status from the dropdown.
   - **Add Comments**: Type a text note explaining current actions or resolutions (e.g. "Ordered replacement screen from supplier").
   - Click "Update Status" to log changes onto the student's visual timeline.

---

### 3.3 Administrator Workflow
Administrators oversee global tickets, reassign technicians, and provision IT staff accounts.

1. **Dashboard (`/admin/dashboard`)**:
   - View master metrics (Total Tickets, Pending, In Progress, Resolved).
   - Global searchable table listing all submitted tickets.
2. **Assign Support Staff**:
   - Click on the assignee name (or "Unassigned" button) on any ticket row to open the Assign Ticket overlay modal.
   - Select a staff member from the dropdown menu and click "Assign Ticket". This logs the action on the ticket timeline and routes it to the technician's queue.
3. **Users Directory (`/admin/users`)**:
   - Master list of all registered users (Students, Staff, Admins) and their creation dates.
   - **Create Staff Accounts**: Click "Add Staff Member", enter full name, email, and password, and click "Create Staff". The account is immediately active, and staff can log in using those credentials.

---

## 4. Profile & Password Management

All logged-in users can click **"Profile"** in the sidebar to access `/profile`:
- View Name, Email, and Role.
- **Change Password**: Input current password, set a new password (minimum 8 characters), and confirm. Click "Update Password" to save changes securely.
