const http = require('http');

const PORT = 3001; // We will run the test server on port 3001
const BASE_URL = `http://localhost:${PORT}`;

// Helper to make HTTP requests and handle Cookies (session persistence)
async function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const reqOptions = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    };

    if (options.cookie) {
      reqOptions.headers['Cookie'] = options.cookie;
    }

    const req = http.request(reqOptions, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        let parsed = data;
        if (res.headers['content-type'] && res.headers['content-type'].includes('application/json')) {
          try {
            parsed = JSON.parse(data);
          } catch (e) {
            // keep raw data
          }
        }
        
        // Extract Set-Cookie header
        const setCookie = res.headers['set-cookie'];
        let cookieVal = null;
        if (setCookie) {
          cookieVal = setCookie.map(c => c.split(';')[0]).join('; ');
        }

        resolve({
          status: res.statusCode,
          headers: res.headers,
          body: parsed,
          cookie: cookieVal,
        });
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    if (options.body) {
      req.write(JSON.stringify(options.body));
    }
    req.end();
  });
}

async function runTests() {
  console.log('=== STARTING INTEGRATION FLOW TESTS ===\n');
  let testCount = 0;
  let passCount = 0;

  function assert(condition, message) {
    testCount++;
    if (condition) {
      passCount++;
      console.log(`[PASS] ${message}`);
    } else {
      console.error(`[FAIL] ${message}`);
    }
  }

  try {
    // ----------------------------------------------------
    // TEST 1: Public registration as a user
    // ----------------------------------------------------
    const userEmail = `student.${Date.now()}@institution.edu`;
    const signupUserRes = await request('/api/auth/signup', {
      method: 'POST',
      body: {
        fullName: 'Test Student User',
        email: userEmail,
        password: 'Student123!',
        role: 'user',
      },
    });

    assert(signupUserRes.status === 200, 'Public user signup returns 200 OK');
    assert(signupUserRes.body.success === true, 'Public user signup returns success true');
    assert(signupUserRes.body.user.role === 'user', 'Public user signup registers user as role "user"');
    assert(signupUserRes.cookie !== null, 'Public user signup issues session cookies');

    const userCookie = signupUserRes.cookie;

    // ----------------------------------------------------
    // TEST 2: Public registration as a staff member (must be forbidden)
    // ----------------------------------------------------
    const signupStaffRes = await request('/api/auth/signup', {
      method: 'POST',
      body: {
        fullName: 'Malicious Staff Hack',
        email: `hack.${Date.now()}@institution.edu`,
        password: 'Password123!',
        role: 'staff',
      },
    });
    assert(signupStaffRes.status === 403, 'Public signup as staff is rejected with 403 Forbidden');
    assert(signupStaffRes.body.error !== undefined, 'Public signup as staff returns an error message');

    // ----------------------------------------------------
    // TEST 3: Login as Admin
    // ----------------------------------------------------
    const loginAdminRes = await request('/api/auth/login', {
      method: 'POST',
      body: {
        email: 'admin@gmail.com',
        password: 'admin123',
      },
    });
    assert(loginAdminRes.status === 200, 'Admin login returns 200 OK');
    assert(loginAdminRes.body.user.role === 'admin', 'Admin login returns role "admin"');
    assert(loginAdminRes.cookie !== null, 'Admin login issues session cookies');

    const adminCookie = loginAdminRes.cookie;

    // ----------------------------------------------------
    // TEST 4: Admin creates a new staff account
    // ----------------------------------------------------
    const staffEmail = `new.staff.${Date.now()}@institution.edu`;
    const adminCreateStaffRes = await request('/api/auth/signup', {
      method: 'POST',
      cookie: adminCookie,
      body: {
        fullName: 'Newly Added Staff',
        email: staffEmail,
        password: 'Staff123!',
        role: 'staff',
      },
    });
    assert(adminCreateStaffRes.status === 200, 'Admin adding staff returns 200 OK');
    assert(adminCreateStaffRes.body.user.role === 'staff', 'Admin successfully added account with role "staff"');

    const newStaffId = adminCreateStaffRes.body.user.id;

    // ----------------------------------------------------
    // TEST 5: Login as the newly created Staff member
    // ----------------------------------------------------
    const loginStaffRes = await request('/api/auth/login', {
      method: 'POST',
      body: {
        email: staffEmail,
        password: 'Staff123!',
      },
    });
    assert(loginStaffRes.status === 200, 'New Staff login returns 200 OK');
    assert(loginStaffRes.body.user.role === 'staff', 'New Staff login validates role "staff"');

    const staffCookie = loginStaffRes.cookie;

    // ----------------------------------------------------
    // TEST 6: Student User submits a support ticket
    // ----------------------------------------------------
    const submitTicketRes = await request('/api/tickets', {
      method: 'POST',
      cookie: userCookie,
      body: {
        title: 'Integration Test Connection Failing',
        description: 'Testing complete end-to-end integration flows.',
        category: 'Network',
        priority: 'high',
      },
    });
    assert(submitTicketRes.status === 200, 'Student user ticket submission returns 200 OK');
    assert(submitTicketRes.body.success === true, 'Ticket submission returns success true');

    const ticketId = submitTicketRes.body.ticketId;

    // ----------------------------------------------------
    // TEST 7: Staff tries to update status of the unassigned ticket (Forbidden)
    // ----------------------------------------------------
    const staffUpdateUnassignedRes = await request(`/api/tickets/${ticketId}`, {
      method: 'PATCH',
      cookie: staffCookie,
      body: {
        status: 'In Progress',
        comment: 'Attempting to work on unassigned ticket',
      },
    });
    assert(signupStaffRes.status === 403, 'Staff status update of unassigned ticket is rejected with 403 Forbidden');

    // ----------------------------------------------------
    // TEST 8: Admin assigns ticket to the new Staff member
    // ----------------------------------------------------
    const adminAssignRes = await request(`/api/tickets/${ticketId}`, {
      method: 'PATCH',
      cookie: adminCookie,
      body: {
        assigned_to: newStaffId,
      },
    });
    assert(adminAssignRes.status === 200, 'Admin assigning ticket to staff returns 200 OK');

    // ----------------------------------------------------
    // TEST 9: Staff now updates status of their assigned ticket (Success)
    // ----------------------------------------------------
    const staffUpdateAssignedRes = await request(`/api/tickets/${ticketId}`, {
      method: 'PATCH',
      cookie: staffCookie,
      body: {
        status: 'In Progress',
        comment: 'Beginning investigation of integration flow.',
      },
    });
    assert(staffUpdateAssignedRes.status === 200, 'Staff status update of assigned ticket returns 200 OK');

    // ----------------------------------------------------
    // TEST 10: Student verifies status updates in ticket history
    // ----------------------------------------------------
    const userDetailRes = await request(`/api/tickets/${ticketId}`, {
      cookie: userCookie,
    });
    assert(userDetailRes.status === 200, 'Student retrieving ticket detail returns 200 OK');
    assert(userDetailRes.body.ticket.status === 'In Progress', 'Ticket status matches "In Progress"');
    assert(userDetailRes.body.history.length === 3, 'Ticket history records Submission, Assignment, and Progress update');
    assert(userDetailRes.body.history[2].comment === 'Beginning investigation of integration flow.', 'Ticket comment successfully matches logged status note');

    // ----------------------------------------------------
    // TEST 11: Non-admin trying to query all users (Forbidden)
    // ----------------------------------------------------
    const userQueryUsersRes = await request('/api/users', {
      cookie: userCookie,
    });
    assert(userQueryUsersRes.status === 403, 'Student query of admin users list is rejected with 403 Forbidden');

    console.log(`\n=== TESTS COMPLETE: Passed ${passCount}/${testCount} ===`);
    process.exit(passCount === testCount ? 0 : 1);

  } catch (error) {
    console.error('Test execution error:', error);
    process.exit(1);
  }
}

runTests();
