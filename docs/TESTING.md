# Testing Guide — Smart HelpDesk System

This document outlines the testing architecture, suites, and procedures configured for the Smart HelpDesk System. The project combines React component unit tests, REST API integrations, role-based access checks (RBAC), and persistent database layer checks.

---

## 1. Test Architecture & Layers

The codebase uses a multi-layered testing strategy:

1. **Unit Tests (Jest & React Testing Library)**:
   - Verifies server utilities, authentication cookie handlers, payload signing, and React UI layout renders.
   - Files are located in `__tests__/`.
2. **Integration & Flow Tests (Node.js HTTP Runner)**:
   - Verifies end-to-end user signup, staff access checks, administrator ticket assignments, database constraints, and visual status timeline history logs.
   - Located at `tests/test_flows.js`.
3. **System Verification (Next.js Build compiler)**:
   - Verifies syntax parsing, static route page pre-generation, type boundary checks, and production compile targets.

---

## 2. Running Unit Tests

Unit tests are managed via Jest and React Testing Library.

To run all unit tests:
```bash
npm run test
```

To run unit tests with code coverage analysis:
```bash
npm run test:coverage
```

### Coverage Reports
The coverage report is outputted to the console and saved to `coverage/index.html`. It details:
- Statements, branches, functions, and line coverage percentages.
- Uncovered lines per component.

---

## 3. Running Integration Flow Tests

Integration flow tests execute API requests against a live development server to assert permissions, cookie tokens, database constraints, and status updates across Admin, Staff, and Student accounts.

To execute the integration flow tests:
1. Spin up the dev server on port `3001` (or change `PORT` in the test script):
   ```bash
   PORT=3001 npm run dev
   ```
2. Execute the test runner:
   ```bash
   node tests/test_flows.js
   ```

### Checked Assertions:
- Public registration as user (defaults to standard User role) -> SUCCESS.
- Public registration as staff member -> BLOCKED (403 Forbidden).
- Authenticated Admin registration of staff profile -> SUCCESS.
- Student creation of support request -> SUCCESS.
- Staff access controls on unassigned tickets -> BLOCKED (403 Forbidden).
- Admin assignment of tickets to staff -> SUCCESS.
- Staff update status and logs on assigned tickets -> SUCCESS.
- Student visual timeline log update verification -> SUCCESS.
- Student querying admin profile directory -> BLOCKED (403 Forbidden).

---

## 4. Code Compilation & Build Audits

Before release or deployment, verify that all static pages and Next.js dynamic routing boundaries compile cleanly:

```bash
npm run build
```
