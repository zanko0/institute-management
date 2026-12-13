const http = require('http');

async function makeRequest(method, path, data = null, cookies = {}) {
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

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function testBrowserLogin() {
  console.log('=== Simulating Browser Login Flow ===\n');

  // Step 1: GET /login (initial page load - browser gets CSRF from login page)
  console.log('1. GET /login (initial page load)');
  const loginPage = await makeRequest('GET', '/login');
  console.log(`   Status: ${loginPage.statusCode}`);
  console.log(`   Content-Type: ${loginPage.headers['content-type']}`);
  console.log(`   Body length: ${loginPage.body.length}`);

  // Check for CSRF token in HTML
  const csrfMatch = loginPage.body.match(/csrfToken["':\s]+([a-f0-9]+)/i);
  if (csrfMatch) {
    console.log(`   CSRF Token in HTML: ${csrfMatch[1]}`);
  } else {
    console.log(`   No CSRF token found in HTML`);
  }

  // Step 2: GET /api/auth/csrf (what browser does when loading signIn form)
  console.log('\n2. GET /api/auth/csrf (client-side fetch)');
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
  console.log('\n3. POST /api/auth/callback/credentials');
  const loginData = {
    email: 'superadmin@institute.edu',
    password: 'Admin@123',
    redirect: false,
    csrfToken: csrfToken,
  };

  const loginResponse = await makeRequest('POST', '/api/auth/callback/credentials', loginData, {
    ...loginPage.cookies,
    ...csrfResponse.cookies,
  });
  console.log(`   Status: ${loginResponse.statusCode}`);
  console.log(`   Body: ${loginResponse.body || '(empty)'}`);
  console.log(`   Location: ${loginResponse.headers.location || 'none'}`);
  console.log(`   Cookies set: ${Object.keys(loginResponse.cookies).join(', ') || 'none'}`);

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
  const dashboardResponse = await makeRequest('GET', '/dashboard', null, {
    ...loginPage.cookies,
    ...csrfResponse.cookies,
    ...loginResponse.cookies,
  });
  console.log(`   Status: ${dashboardResponse.statusCode}`);
  console.log(`   Location: ${dashboardResponse.headers.location || 'none'}`);
  console.log(`   Body starts with: ${dashboardResponse.body.substring(0, 200)}`);
}

testBrowserLogin().catch(console.error);