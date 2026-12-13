const http = require('http');

const BASE_URL = 'http://localhost:3000';
const cookieJar = {};

function makeRequest(method, path, data = null, cookies = {}) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Cookie': Object.entries(cookies).map(([k, v]) => `${k}=${v}`).join('; '),
      },
    };

    const req = http.request(options, (res) => {
      // Capture cookies from response
      const setCookie = res.headers['set-cookie'];
      if (setCookie) {
        setCookie.forEach(cookie => {
          const [nameValue] = cookie.split(';');
          const [name, value] = nameValue.split('=');
          cookieJar[name.trim()] = value.trim();
        });
      }

      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: body,
          cookies: { ...cookieJar }
        });
      });
    });

    req.on('error', reject);

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function testLogin() {
  console.log('=== Testing Login Flow ===\n');

  // Step 1: GET /login (to establish session)
  console.log('1. GET /login');
  const loginPage = await makeRequest('GET', '/login');
  console.log(`   Status: ${loginPage.statusCode}`);
  console.log(`   Cookies: ${JSON.stringify(loginPage.cookies)}`);

  // Step 2: GET /api/auth/csrf
  console.log('\n2. GET /api/auth/csrf');
  const csrfResponse = await makeRequest('GET', '/api/auth/csrf', null, loginPage.cookies);
  console.log(`   Status: ${csrfResponse.statusCode}`);
  console.log(`   Body: ${csrfResponse.body}`);
  console.log(`   Cookies: ${JSON.stringify(csrfResponse.cookies)}`);

  // Parse CSRF token from response
  let csrfToken = null;
  try {
    const data = JSON.parse(csrfResponse.body);
    csrfToken = data.csrfToken;
    console.log(`   CSRF Token: ${csrfToken}`);
  } catch (e) {
    console.log('   Failed to parse CSRF response');
  }

  // Also check for CSRF cookie
  const csrfCookie = Object.keys(csrfResponse.cookies).find(k => k.includes('csrf'));
  if (csrfCookie) {
    console.log(`   CSRF Cookie (${csrfCookie}): ${csrfResponse.cookies[csrfCookie]}`);
  }

  // Step 3: POST /api/auth/callback/credentials
  console.log('\n3. POST /api/auth/callback/credentials');
  const loginData = {
    email: 'superadmin@institute.edu',
    password: 'Admin@123',
    redirect: false,
    csrfToken: csrfToken,
  };

  const loginResponse = await makeRequest('POST', '/api/auth/callback/credentials', loginData, csrfResponse.cookies);
  console.log(`   Status: ${loginResponse.statusCode}`);
  console.log(`   Body: ${loginResponse.body}`);
  console.log(`   Cookies: ${JSON.stringify(loginResponse.cookies)}`);

  // Step 4: Check if session cookie is set
  const sessionCookie = Object.keys(loginResponse.cookies).find(k => k.includes('institute_session') && !k.includes('csrf') && !k.includes('callback'));
  if (sessionCookie) {
    console.log(`\n4. Session Cookie (${sessionCookie}): ${loginResponse.cookies[sessionCookie]}`);
  }

  // Step 5: Try accessing dashboard
  console.log('\n5. GET /dashboard (with session cookie)');
  const dashboardResponse = await makeRequest('GET', '/dashboard', null, loginResponse.cookies);
  console.log(`   Status: ${dashboardResponse.statusCode}`);
  console.log(`   Redirect: ${dashboardResponse.headers.location || 'none'}`);
}

testLogin().catch(console.error);