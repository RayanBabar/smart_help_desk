# Windows Setup Guide — Smart HelpDesk System

This guide outlines the steps required to install, configure, compile, and run the Smart HelpDesk System on a Windows operating system environment.

---

## 1. Prerequisites

Before starting, ensure the following software is installed on your Windows machine:

1. **Node.js (v18.0.0 or higher)**:
   - Download the LTS installer from [nodejs.org](https://nodejs.org/).
   - Ensure you check the box to **"Automatically install the necessary tools"** (Chocolatey) during setup, as this helps configure build tools for native node modules.
2. **Git**:
   - Download the Git for Windows installer from [git-scm.com](https://git-scm.com/).
3. **Web Browser**:
   - Google Chrome, Microsoft Edge, or Mozilla Firefox.

---

## 2. Installation Steps

### Step 1: Open Command Terminal
Open **PowerShell** or **Command Prompt** (cmd) as an Administrator:
- Press `Windows Key`, type `PowerShell`, right-click and select **"Run as Administrator"**.

### Step 2: Navigate to Project Directory
Navigate to the directory where you extracted or cloned the Smart HelpDesk codebase:
```powershell
cd C:\path\to\your\workspace\smart_help_desk
```
*(Replace `C:\path\to\your\workspace\smart_help_desk` with your actual file path).*

### Step 3: Install Project Dependencies
Run `npm install` to download all node packages:
```powershell
npm install
```

> [!NOTE]  
> The project utilizes `better-sqlite3`, which contains native C++ bindings. During `npm install`, precompiled binaries for Windows x64 are downloaded automatically. 
> If you encounter compilation errors, ensure that Windows Build Tools are installed. You can install them by running:
> ```powershell
> npm install --global --production windows-build-tools
> ```
> Or install them via the Visual Studio Installer (selecting the **Desktop development with C++** workload).

---

## 3. Running the Application

### Development Mode
To start the Next.js local development server:
```powershell
npm run dev
```
Once started, the terminal will show:
`Ready in ... ms. Local: http://localhost:3000`

Open your web browser and navigate to:
👉 **[http://localhost:3000](http://localhost:3000)**

### Production Build & Server
To verify static compilation and run the optimized production bundle:
1. Compile pages and build assets:
   ```powershell
   npm run build
   ```
2. Start the production HTTP server:
   ```powershell
   npm start
   ```

---

## 4. Running Verification Test Suites

### Unit Tests (Jest)
To run component and helper library unit tests:
```powershell
npm run test
```

### Integration Flow Tests
To run API integration flow tests against a running dev server:
1. In one PowerShell window, start the server:
   ```powershell
   $env:PORT="3001"; npm run dev
   ```
2. In a second PowerShell window, execute the test runner script:
    ```powershell
    node .\tests\test_flows.js
    ```

---

## 5. Troubleshooting Windows Issues

* **Execution Policy Restricted**:
  If PowerShell returns an execution policy error when trying to run npm scripts, run this command:
  ```powershell
  Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
  ```
* **Port 3000 Already in Use**:
  If the dev server complains about port conflicts, kill the process holding port 3000:
  ```powershell
  Stop-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess -Force
  ```
* **SQLite Database Lock**:
  If SQLite raises a `database is locked` error, ensure no other background development servers are reading/writing to `smart_helpdesk.db`. Close active Node tasks.
