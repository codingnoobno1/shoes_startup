// Writes only to isolated loopback staging. Reads codes from a private test SMTP sink.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const origin=process.env.CUSTOMER_TEST_ORIGIN||'https://localhost:13000';
assert.ok(['localhost','127.0.0.1','[::1]'].includes(new URL(origin).hostname),'Customer writes require isolated loopback staging');
const run=promisify(execFile);
async function sink() {
  const result=await run('C:/Windows/System32/OpenSSH/ssh.exe',[
    '-o','BatchMode=yes','-o','StrictHostKeyChecking=yes',
    '-o','UserKnownHostsFile=target/azure-known-hosts',
    '-i','C:/Users/Tushar Yadav/.ssh/lucabrasi_azure_ed25519',
    'lucabrasiops@135.235.136.4','docker exec customer-stage-mail cat /data/mail.json'
  ],{cwd:'C:/Users/Tushar Yadav/.codex/worktrees/payment-sdks/lucabrasi-backend'});
  return JSON.parse(result.stdout);
}
const {chromium}=await import(pathToFileURL(path.resolve(process.env.PLAYWRIGHT_MODULE)).href);
const browser=await chromium.launch({channel:'msedge',headless:true});
const context=await browser.newContext({ignoreHTTPSErrors:true,viewport:{width:1440,height:1100}});
const errors=[],blocked=[];
await context.route('**/*',route=>{
  if(!['GET','HEAD','OPTIONS'].includes(route.request().method())&&new URL(route.request().url()).origin!==origin){blocked.push(route.request().url());return route.abort();}
  return route.continue();
});
const health=await (await context.request.get(origin+'/api/v1/health')).json();assert.equal(health.razorpayConfigured,false);
const page=await context.newPage();page.on('pageerror',error=>errors.push(error.message));
const output='../lucabrasi-backend/target/customer-account-browser';await fs.mkdir(output,{recursive:true});
const suffix=Date.now().toString(36),email=`signup-${suffix}@example.test`,unknown=`new-signin-${suffix}@example.test`;
const password='Isolated buyer password 123!';
async function fillRegistration(name) {
  for(const [key,value] of Object.entries({fullName:name,phone:'9876543210',password,confirmPassword:password,
    address:'42 Browser Test Road',city:'Yamuna Nagar',state:'Haryana',pincode:'135001',landmark:'Test Library'}))
    await page.locator(`[name="${key}"]`).fill(value);
}
async function submitCode(recipient) {
  const messages=await sink(),mail=messages.filter(item=>item.to.includes(recipient)).at(-1);
  assert.match(mail.code,/^[0-9]{6}$/);assert.ok(mail.subject.includes('Luca Brasi email verification'));
  await page.locator('[name="otp"]').fill(mail.code.split('').join(' '));
  assert.equal(await page.locator('[name="otp"]').inputValue(),mail.code);
  await page.getByRole('button',{name:/Verify &/}).click();
}
try {
  await page.goto(origin+'/account/create?next=%2Fcheckout');
  await page.getByRole('heading',{name:'Create your account',exact:true}).waitFor();
  await fillRegistration('Browser Test Buyer');await page.locator('[name="email"]').fill(email);
  await page.locator('[name="confirmPassword"]').fill('Mismatched password!');
  await page.getByRole('button',{name:'Continue to email verification →',exact:true}).click();
  await page.getByRole('alert').filter({hasText:'Passwords do not match'}).waitFor();
  await page.locator('[name="confirmPassword"]').fill(password);
  await page.screenshot({path:output+'/registration-desktop.png',fullPage:true});
  await page.getByRole('button',{name:'Continue to email verification →',exact:true}).click();
  await page.getByRole('heading',{name:'Verify your email',exact:true}).waitFor();
  await submitCode(email);
  await page.getByRole('heading',{name:'Welcome, Browser Test Buyer',exact:true}).waitFor();
  await page.getByRole('link',{name:'Return to checkout →',exact:true}).waitFor();
  await page.getByText('42 Browser Test Road',{exact:false}).waitFor();
  const profile=await (await context.request.get(origin+'/api/v1/customer/me')).json();
  assert.equal(profile.phone,'9876543210');assert.equal(profile.pincode,'135001');assert.equal(profile.landmark,'Test Library');
  assert.equal(profile.password,undefined);assert.equal(profile.passwordHash,undefined);
  await page.screenshot({path:output+'/verified-profile.png',fullPage:true});
  const cookies=await context.cookies();const session=cookies.find(cookie=>cookie.name==='__Host-lbi_customer');assert.ok(session.httpOnly&&session.secure);
  await page.getByRole('button',{name:'Sign out',exact:true}).click();
  await page.getByRole('heading',{name:'Create your account',exact:true}).waitFor();
  assert.equal((await context.request.get(origin+'/api/v1/customer/me')).status(),401);
  await page.goto(origin+'/account/sign-in');
  await page.getByRole('heading',{name:'Sign in to Luca Brasi',exact:true}).waitFor();
  await page.locator('[name="email"]').fill(email);await page.locator('[name="password"]').fill('Wrong password!');
  await page.getByRole('button',{name:'Sign in →',exact:true}).click();
  await page.getByRole('alert').filter({hasText:'Email or password is incorrect'}).waitFor();
  await page.locator('[name="password"]').fill(password);await page.getByRole('button',{name:'Sign in →',exact:true}).click();
  await page.getByRole('heading',{name:'Welcome, Browser Test Buyer',exact:true}).waitFor();
  const listings=await (await context.request.get(origin+'/api/v1/catalog/listings')).json();const listing=listings.items[0];
  await page.goto(origin+`/checkout?product=${listing.product.slug}&listing=${listing.id}`);
  await page.locator('[name="phone"]').waitFor();
  assert.equal(await page.locator('[name="phone"]').inputValue(),'9876543210');
  assert.equal(await page.locator('[name="pincode"]').inputValue(),'135001');
  assert.ok((await page.locator('[name="address"]').inputValue()).includes('Test Library'));
  await page.goto(origin+'/account');await page.getByRole('button',{name:'Sign out',exact:true}).click();
  await page.getByRole('heading',{name:'Sign in to Luca Brasi',exact:true}).waitFor();
  await page.getByRole('button',{name:'Forgot password? Sign in with an email code',exact:true}).click();
  await page.locator('[name="email"]').fill(unknown);await page.getByRole('button',{name:'Send sign-in code →',exact:true}).click();
  await page.getByRole('heading',{name:'Verify your email',exact:true}).waitFor();
  const mailCount=(await sink()).length;await submitCode(unknown);
  await page.getByRole('heading',{name:'Create your account',exact:true}).waitFor();
  await page.getByText('Your code was correct. Fill in your details to finish creating your account.',{exact:true}).waitFor();
  await fillRegistration('First Time Signin Buyer');
  await page.getByRole('button',{name:'Create verified account',exact:true}).click();
  await page.getByRole('heading',{name:'Welcome, First Time Signin Buyer',exact:true}).waitFor();
  assert.equal((await sink()).length,mailCount,'Completing a verified sign-in must not send another code');
  await page.getByRole('button',{name:'Sign out',exact:true}).click();
  await page.getByRole('heading',{name:'Sign in to Luca Brasi',exact:true}).waitFor();
  await page.goto(origin+'/account/create');await page.setViewportSize({width:390,height:844});
  await page.getByRole('heading',{name:'Create your account',exact:true}).waitFor();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
  await page.screenshot({path:output+'/registration-mobile.png',fullPage:true});
  assert.deepEqual(errors,[]);assert.deepEqual(blocked,[]);
  const report={passed:true,origin,flows:['required profile fields','password confirmation','TLS test SMTP delivery','spaced code paste','email verification','private saved profile','secure customer session','logout revocation','wrong password rejected','password sign-in','checkout address autofill','first-time OTP sign-in completes registration without another email','mobile layout'],realEmailsSent:0,browserErrors:errors};
  await fs.writeFile(output+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
} finally {await browser.close();}
