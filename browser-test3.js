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

async function testFormDataLogin() {
  console.log('=== Testing with form data (like signIn does) ===\n');

  // Step 1: GET /login?callbackUrl=/dashboard
  console.log('1. GET /login?callbackUrl=/dashboard');
  const loginPage = await makeRequest('GET', '/login?callbackUrl=/dashboard');
  console.log(`   Status: ${loginPage.statusCode}`);

  // Step 2: GET /api/auth/csrf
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

  // Step 3: POST /api/auth/callback/credentials with form data
  console.log('\n3. POST /api/auth/callback/credentials (form data)');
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
  console.log(`   Cookies set: ${JSON.stringify(loginResponse.cookies)}`);

  // Check if session cookie is set
  const sessionCookie = Object.keys(loginResponse.cookies).find(k =>
    k.includes('institute_session') && !k.includes('csrf') && !k.includes('callback')
  );
  if (sessionCookie) {
    console.log(`\n4. Session Cookie (${sessionCookie}): SET`);
  } else {
    console.log('\n4. NO SESSION COOKIE SET!');
  }

  // Step 5: GET /dashboard with session cookie
  console.log('\n5. GET /dashboard (with session cookie)');
  const dashboardCookies = { ...loginPage.cookies, ...csrfResponse.cookies, ...loginResponse.cookies };
  const dashboardResponse = await makeRequest('GET', '/dashboard', null, dashboardCookies);
  console.log(`   Status: ${dashboardResponse.statusCode}`);
  console.log(`   Location: ${dashboardResponse.headers.location || 'none'}`);
}

testFormDataLogin().catch(console.error);