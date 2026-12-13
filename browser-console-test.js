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

async function testLoginPageJS() {
  console.log('=== Testing Login Page JavaScript ===\n');

  // Step 1: GET /login?callbackUrl=/dashboard
  console.log('1. GET /login?callbackUrl=/dashboard');
  const loginPage = await makeRequest('GET', '/login?callbackUrl=/dashboard');
  console.log(`   Status: ${loginPage.statusCode}`);
  console.log(`   Content-Type: ${loginPage.headers['content-type']}`);

  // Check for any JavaScript errors in the HTML
  // Look for the main chunks
  const jsChunks = loginPage.body.match(/src="([^"]*\.js)"/g);
  if (jsChunks) {
    console.log(`\n   JavaScript chunks found:`);
    jsChunks.forEach(chunk => console.log(`     ${chunk}`));
  }

  // Check for hydration markers
  if (loginPage.body.includes('data-nextjs-scroll-focus')) {
    console.log('\n   Has Next.js hydration markers');
  }

  // Check if React is loaded
  if (loginPage.body.includes('react') || loginPage.body.includes('React')) {
    console.log('   React references found');
  }

  // Check for login form
  if (loginPage.body.includes('Sign In')) {
    console.log('   Login form "Sign In" text found');
  }

  // Check for Suspense fallback
  if (loginPage.body.includes('Loading...')) {
    console.log('   Suspense fallback "Loading..." found');
  }

  // Check for any inline scripts
  const inlineScripts = loginPage.body.match(/<script[^>]*>([\s\S]*?)<\/script>/g);
  if (inlineScripts) {
    console.log(`\n   Inline scripts found: ${inlineScripts.length}`);
    inlineScripts.forEach((script, i) => {
      const content = script.replace(/<script[^>]*>/, '').replace(/<\/script>/, '').trim();
      if (content.length > 50) {
        console.log(`     Script ${i + 1}: ${content.substring(0, 200)}...`);
      }
    });
  }

  // Step 2: Check /_next/static/chunks/webpack*.js - main client bundle
  console.log('\n2. Checking for main JS bundles...');
  const mainJsMatch = loginPage.body.match(/src="([^"]*main[^"]*\.js)"/);
  if (mainJsMatch) {
    console.log(`   Main JS: ${mainJsMatch[1]}`);
    const mainJs = await makeRequest('GET', mainJsMatch[1], null, loginPage.cookies);
    console.log(`   Status: ${mainJs.statusCode}`);
    console.log(`   Size: ${mainJs.body.length} bytes`);
    if (mainJs.statusCode === 200) {
      // Check for key functions
      if (mainJs.body.includes('signIn')) console.log('   Contains signIn function');
      if (mainJs.body.includes('getCsrfToken')) console.log('   Contains getCsrfToken function');
      if (mainJs.body.includes('next-auth')) console.log('   Contains next-auth references');
    }
  }

  // Check for _app.js or _buildManifest.js
  const buildManifestMatch = loginPage.body.match(/src="([^"]*_buildManifest\.js)"/);
  if (buildManifestMatch) {
    const manifest = await makeRequest('GET', buildManifestMatch[1], null, loginPage.cookies);
    console.log(`\n   _buildManifest.js: ${manifest.statusCode}`);
  }

  // Step 3: Test login flow with full client-side behavior
  console.log('\n3. Full login flow simulation...');
  const csrfResponse = await makeRequest('GET', '/api/auth/csrf', null, loginPage.cookies);
  console.log(`   CSRF Status: ${csrfResponse.statusCode}`);

  let csrfToken = null;
  try {
    const data = JSON.parse(csrfResponse.body);
    csrfToken = data.csrfToken;
    console.log(`   CSRF Token: ${csrfToken}`);
  } catch (e) {
    console.log('   Failed to parse CSRF response');
  }

  const loginData = {
    email: 'superadmin@institute.edu',
    password: 'Admin@123',
    redirect: 'false',
    callbackUrl: '/dashboard',
    csrfToken: csrfToken,
  };

  const allCookies = { ...loginPage.cookies, ...csrfResponse.cookies };
  const loginResponse = await makeRequest('POST', '/api/auth/callback/credentials', loginData, allCookies, 'application/x-www-form-urlencoded');
  console.log(`   Login Status: ${loginResponse.statusCode}`);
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

  // Step 4: Test router.push to dashboard (client-side navigation)
  console.log('\n4. Client-side navigation to dashboard...');
  const dashboardResponse = await makeRequest('GET', '/dashboard', null, sessionCookies);
  console.log(`   Status: ${dashboardResponse.statusCode}`);
  console.log(`   Location: ${dashboardResponse.headers.location || 'none'}`);

  // Check if dashboard has proper content
  if (dashboardResponse.statusCode === 200) {
    if (dashboardResponse.body.includes('Dashboard') || dashboardResponse.body.includes('dashboard')) {
      console.log('   Dashboard content found');
    }
    if (dashboardResponse.body.includes('Institute MS') || dashboardResponse.body.includes('Institute Management')) {
      console.log('   App title found');
    }
    if (dashboardResponse.body.includes('sidebar') || dashboardResponse.body.includes('Sidebar')) {
      console.log('   Sidebar references found');
    }
  }
}

testLoginPageJS().catch(console.error);