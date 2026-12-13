const http = require('http');

async function makeRequest(method, path, data = null, cookies = {}, contentType = 'application/json') {
  return new Promise((resolve, reject) => {
    const body = data ? (contentType === 'application/json' ? JSON.stringify(data) : new URLSearchParams(data).toString()) : null;
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: method,
      headers: {
        'Content-Type': contentType,
        'Cookie': Object.entries(cookies).map(([k, v]) => `${k}=${v}`).join('; '),
        ...(body ? { 'Content-Length': Buffer.byteLength(body) } : {}),
      },
    };

    const req = http.request(options, (res) => {
      const setCookie = res.headers['set-cookie'];
      const responseCookies = {};
      if (setCookie) {
        setCookie.forEach(cookie => {
          const [nameValue] = cookie.split(';');
          const [name, value] = nameValue.split('=');
          responseCookies[name.trim()] = value.trim();
        });
      }

      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: body,
          cookies: responseCookies
        });
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(body);
    }
    req.end();
  });
}

async function comprehensiveTest() {
  console.log('=== Comprehensive Application Test ===\n');

  // Step 1: Full login flow
  console.log('1. GET /login?callbackUrl=/dashboard');
  const loginPage = await makeRequest('GET', '/login?callbackUrl=/dashboard');
  console.log(`   Status: ${loginPage.statusCode}`);

  console.log('\n2. GET /api/auth/csrf');
  const csrfResponse = await makeRequest('GET', '/api/auth/csrf', null, loginPage.cookies);
  console.log(`   Status: ${csrfResponse.statusCode}`);

  let csrfToken = null;
  try {
    const data = JSON.parse(csrfResponse.body);
    csrfToken = data.csrfToken;
    console.log(`   CSRF Token: ${csrfToken}`);
  } catch (e) {
    console.log('   Failed to parse CSRF response');
  }

  console.log('\n3. POST /api/auth/callback/credentials');
  const loginData = {
    email: 'superadmin@institute.edu',
    password: 'Admin@123',
    redirect: 'false',
    callbackUrl: '/dashboard',
    csrfToken: csrfToken,
  };

  const allCookies = { ...loginPage.cookies, ...csrfResponse.cookies };
  const loginResponse = await makeRequest('POST', '/api/auth/callback/credentials', loginData, allCookies, 'application/x-www-form-urlencoded');
  console.log(`   Status: ${loginResponse.statusCode}`);
  console.log(`   Location: ${loginResponse.headers.location || 'none'}`);

  const sessionCookie = Object.keys(loginResponse.cookies).find(k =>
    k.includes('institute_session') && !k.includes('csrf') && !k.includes('callback')
  );
  if (!sessionCookie) {
    console.log('   FAILED: No session cookie set!');
    return;
  }
  console.log(`   Session Cookie: SET`);

  // Merge all cookies
  const sessionCookies = { ...loginPage.cookies, ...csrfResponse.cookies, ...loginResponse.cookies };

  // Step 2: Test protected routes
  const routes = [
    '/dashboard',
    '/students',
    '/teachers',
    '/courses',
    '/departments',
    '/library',
    '/attendance',
    '/examinations',
    '/finance',
    '/announcements',
    '/settings',
    '/profile',
  ];

  console.log('\n=== Testing Protected Routes ===\n');
  for (const route of routes) {
    console.log(`Testing ${route}...`);
    const response = await makeRequest('GET', route, null, sessionCookies);
    console.log(`   Status: ${response.statusCode}`);
    console.log(`   Location: ${response.headers.location || 'none'}`);

    if (response.statusCode === 200) {
      if (response.body.includes('Sign in') || response.body.includes('login') || response.body.includes('Login')) {
        console.log(`   WARNING: Redirected to login page (session not recognized)`);
      } else if (response.body.length > 1000) {
        console.log(`   OK: Page loaded (${response.body.length} bytes)`);
      } else {
        console.log(`   OK: Page loaded (${response.body.length} bytes)`);
      }
    } else if (response.statusCode === 307 || response.statusCode === 302) {
      console.log(`   REDIRECT: ${response.headers.location}`);
    } else {
      console.log(`   ERROR: Unexpected status`);
    }
    console.log('');
  }

  // Step 3: Test API routes
  console.log('\n=== Testing API Routes ===\n');
  const apiRoutes = [
    '/api/students',
    '/api/teachers',
    '/api/courses',
    '/api/departments',
    '/api/library/books',
    '/api/library/categories',
    '/api/attendance',
    '/api/examinations',
    '/api/finance/fees',
    '/api/announcements',
  ];

  for (const route of apiRoutes) {
    console.log(`Testing ${route}...`);
    const response = await makeRequest('GET', route, null, sessionCookies);
    console.log(`   Status: ${response.statusCode}`);
    console.log(`   Content-Type: ${response.headers['content-type'] || 'none'}`);
    if (response.statusCode === 200) {
      try {
        const data = JSON.parse(response.body);
        console.log(`   OK: JSON response (${Array.isArray(data) ? data.length + ' items' : 'object'})`);
      } catch {
        console.log(`   OK: Response received (${response.body.length} bytes)`);
      }
    } else if (response.statusCode === 401) {
      console.log(`   UNAUTHORIZED`);
    } else if (response.statusCode === 403) {
      console.log(`   FORBIDDEN`);
    } else {
      console.log(`   Response: ${response.body.substring(0, 200)}`);
    }
    console.log('');
  }

  // Step 4: Test logout
  console.log('\n=== Testing Logout ===\n');
  console.log('POST /api/auth/signout');
  const logoutResponse = await makeRequest('POST', '/api/auth/signout', null, sessionCookies);
  console.log(`   Status: ${logoutResponse.statusCode}`);
  console.log(`   Location: ${logoutResponse.headers.location || 'none'}`);
  console.log(`   Cookies cleared: ${JSON.stringify(logoutResponse.cookies)}`);

  console.log('\n=== All Tests Complete ===');
}

comprehensiveTest().catch(console.error);