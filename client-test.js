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

async function testClientSideFlow() {
  console.log('=== Simulating Full Client Flow ===\n');

  // Step 1: GET /login?callbackUrl=/dashboard - this returns HTML with client-side JS
  console.log('1. GET /login?callbackUrl=/dashboard');
  const loginPage = await makeRequest('GET', '/login?callbackUrl=/dashboard');
  console.log(`   Status: ${loginPage.statusCode}`);
  console.log(`   Content-Type: ${loginPage.headers['content-type']}`);
  console.log(`   Body length: ${loginPage.body.length}`);

  // Check if the HTML contains the LoginForm component or Suspense fallback
  if (loginPage.body.includes('Loading...')) {
    console.log('   HTML contains Suspense fallback (Loading...)');
  }
  if (loginPage.body.includes('Sign In')) {
    console.log('   HTML contains Sign In button (LoginForm rendered)');
  }
  if (loginPage.body.includes('Institute Management System')) {
    console.log('   HTML contains page title');
  }

  // Step 2: GET /api/auth/csrf (client-side fetch from getCsrfToken)
  console.log('\n2. GET /api/auth/csrf (client-side)');
  const csrfResponse = await makeRequest('GET', '/api/auth/csrf', null, loginPage.cookies);
  console.log(`   Status: ${csrfResponse.statusCode}`);
  console.log(`   Body: ${csrfResponse.body}`);

  let csrfToken = null;
  try {
    const data = JSON.parse(csrfResponse.body);
    csrfToken = data.csrfToken;
    console.log(`   CSRF Token: ${csrfToken}`);
  } catch (e) {
    console.log('   Failed to parse CSRF response');
  }

  // Step 3: POST /api/auth/callback/credentials (what signIn() does)
  console.log('\n3. POST /api/auth/callback/credentials (client-side signIn)');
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
  console.log(`   Body: ${loginResponse.body || '(empty)'}`);
  console.log(`   Location: ${loginResponse.headers.location || 'none'}`);
  console.log(`   Set-Cookie: ${JSON.stringify(loginResponse.cookies)}`);

  // Check if session cookie is set
  const sessionCookie = Object.keys(loginResponse.cookies).find(k =>
    k.includes('institute_session') && !k.includes('csrf') && !k.includes('callback')
  );
  if (sessionCookie) {
    console.log(`\n4. Session Cookie (${sessionCookie}): SET`);
  } else {
    console.log('\n4. NO SESSION COOKIE SET!');
  }

  // Step 5: router.push('/dashboard') - client-side navigation
  console.log('\n5. GET /dashboard (client-side navigation after login)');
  const dashboardCookies = { ...loginPage.cookies, ...csrfResponse.cookies, ...loginResponse.cookies };
  const dashboardResponse = await makeRequest('GET', '/dashboard', null, dashboardCookies);
  console.log(`   Status: ${dashboardResponse.statusCode}`);
  console.log(`   Location: ${dashboardResponse.headers.location || 'none'}`);

  // Check if dashboard loads correctly
  if (dashboardResponse.statusCode === 200) {
    if (dashboardResponse.body.includes('Dashboard')) {
      console.log('   Dashboard page loaded successfully');
    } else if (dashboardResponse.body.includes('Sign in')) {
      console.log('   Dashboard redirected to login (session not recognized)');
    } else {
      console.log('   Dashboard returned HTML but unclear content');
    }
  } else if (dashboardResponse.statusCode === 307 || dashboardResponse.statusCode === 302) {
    console.log(`   Redirected to: ${dashboardResponse.headers.location}`);
  }
}

testClientSideFlow().catch(console.error);