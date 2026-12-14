/**
 * End-to-end API tests. They use the cluster in MONGODB_URI but a separate
 * database (smartautos_test), which is wiped on every run.
 */
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
// Point at a closed port so the tests cover what happens when the AI service is down.
process.env.AI_SERVICE_URL = 'http://127.0.0.1:9';
process.env.NEW_LISTING_POLICY = 'auto';

const { default: mongoose } = await import('mongoose');
const { assertEnv, env } = await import('../src/config/env.js');
const { createApp } = await import('../src/app.js');
const { seedDatabase, DEMO_PASSWORD } = await import('../scripts/seed.js');

const TEST_DB = 'smartautos_test';
let server;
let base;

/** A tiny browser: remembers the session cookie between calls. */
function client() {
  let cookie = '';
  return async (method, path, body) => {
    const res = await fetch(`${base}${path}`, {
      method,
      headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...(cookie ? { cookie } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const set = res.headers.get('set-cookie');
    if (set) cookie = set.split(';')[0];
    return { status: res.status, body: await res.json() };
  };
}

async function signIn(address) {
  const call = client();
  const res = await call('POST', '/auth/login', { email: address, password: DEMO_PASSWORD });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  return call;
}

const address = { recipientName: 'Test Buyer', phone: '03001234567', address: 'House 1, Street 2', city: 'Lahore' };

before(async () => {
  assertEnv();
  await mongoose.connect(env.mongoUri, { dbName: TEST_DB, serverSelectionTimeoutMS: 15000 });
  assert.equal(mongoose.connection.db.databaseName, TEST_DB);
  await mongoose.connection.db.dropDatabase();
  await Promise.all(Object.values(mongoose.models).map((m) => m.createCollection().then(() => m.createIndexes())));
  await seedDatabase({ rounds: 4 });
  server = createApp().listen(0);
  base = `http://127.0.0.1:${server.address().port}/api/v1`;
});

after(async () => {
  server?.close();
  await mongoose.disconnect();
});

describe('accounts', () => {
  test('register, verify, then sign in', async () => {
    const call = client();
    const account = { name: 'New Person', email: 'new.person@example.com', password: 'Str0ngPass1' };
    const registered = await call('POST', '/auth/register', account);
    assert.equal(registered.status, 202);

    const early = await call('POST', '/auth/login', { email: account.email, password: account.password });
    assert.equal(early.body.code, 'UNVERIFIED');

    const verified = await call('POST', '/auth/verify-email', { email: account.email, token: registered.body.devToken });
    assert.equal(verified.status, 200);
    const login = await call('POST', '/auth/login', { email: account.email, password: account.password });
    assert.equal(login.status, 200);
    assert.equal(login.body.user.passwordHash, undefined);
  });

  test('locks after five wrong passwords', async () => {
    const call = client();
    let res;
    for (let i = 0; i < 5; i += 1) {
      res = await call('POST', '/auth/login', { email: 'motormart@smartautos.demo', password: 'Wrong1234' });
    }
    assert.equal(res.status, 423);
  });

  test('a buyer cannot use administrator routes, and visitors see no private data', async () => {
    const buyer = await signIn('buyer@smartautos.demo');
    assert.equal((await buyer('PATCH', '/admin/users/usr-seller-1/status', { status: 'Suspended', reason: 'test' })).status, 403);

    const visitor = await client()('GET', '/bootstrap');
    assert.equal(visitor.status, 200);
    assert.deepEqual(visitor.body.orders ?? [], []);
    assert.doesNotMatch(JSON.stringify(visitor.body), /passwordHash|buyer@smartautos\.demo/);
  });
});

describe('orders', () => {
  test('two buyers cannot both take the last unit', async () => {
    const { default: listings } = { default: mongoose.model('Listing') };
    await listings.updateOne({ _id: 'lst-101' }, { stock: 1 });
    const { price } = await listings.findById('lst-101');
    const buyers = [await signIn('buyer@smartautos.demo'), await signIn('dual@smartautos.demo')];
    const order = { items: [{ listingId: 'lst-101', quantity: 1, priceSnapshot: price }], paymentMethod: 'Cash on Delivery', deliveryAddress: address };

    const results = await Promise.all(buyers.map((buyer) => buyer('POST', '/orders', order)));
    assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
    assert.equal((await listings.findById('lst-101')).stock, 0);
  });

  test('online payment must be completed first', async () => {
    const buyer = await signIn('buyer@smartautos.demo');
    const { price } = await mongoose.model('Listing').findById('lst-102');
    const res = await buyer('POST', '/orders', {
      items: [{ listingId: 'lst-102', quantity: 1, priceSnapshot: price }],
      paymentMethod: 'Online Payment (Sandbox)',
      deliveryAddress: address,
    });
    assert.equal(res.status, 402);
  });
});

describe('listings', () => {
  test('search returns only published, in-stock parts', async () => {
    const res = await client()('GET', '/listings');
    assert.equal(res.status, 200);
    assert.ok(res.body.items.length > 0 && res.body.items.length <= 20);
    assert.ok(res.body.items.every((l) => l.status === 'Published' && l.stock > 0));
  });

  test('a new listing waits for an administrator', async () => {
    const seller = await signIn('seller@smartautos.demo');
    const draft = { title: 'Test brake pad set', category: 'Brakes', brand: 'Toyota', condition: 'New', price: 4500, stock: 3, isDraft: true };
    const saved = await seller('POST', '/listings', draft);
    assert.equal(saved.status, 201, JSON.stringify(saved.body));
    assert.equal(saved.body.listing.status, 'Draft');

    const submitted = await seller('PATCH', `/listings/${saved.body.listing.id}`, { ...draft, isDraft: false });
    assert.equal(submitted.status, 400, 'a new part needs a photo');
  });

  test('compatibility reports that it is unavailable when the AI service is down', async () => {
    const res = await client()('POST', '/compatibility/check', {
      listingId: 'lst-101',
      vehicle: { make: 'Toyota', model: 'Corolla', year: 2018 },
    });
    assert.equal(res.status, 503);
    assert.equal(res.body.code, 'AI_UNAVAILABLE');
  });

  test('a listing is held when the fraud check cannot run', async () => {
    const seller = await signIn('seller@smartautos.demo');
    const current = (await client()('GET', '/listings/lst-101')).body;
    const fields = ['title', 'category', 'brand', 'partNumber', 'oemNumbers', 'condition', 'stock', 'warrantyMonths', 'description', 'images', 'universal', 'declaredFitments'];
    const body = { ...Object.fromEntries(fields.map((k) => [k, current[k]])), price: current.price - 100 };
    // Demo illustrations count as images the seller already owns.
    const res = await seller('PATCH', '/listings/lst-101', body);
    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.equal(res.body.listing.status, 'Held for review');
  });
});

describe('wishlist alerts', () => {
  let seller;
  let buyer;
  let admin;

  before(async () => {
    [seller, buyer, admin] = await Promise.all(['seller', 'buyer', 'admin'].map((who) => signIn(`${who}@smartautos.demo`)));
  });

  /** A published listing the buyer has wishlisted, with shortcuts for what happens to it next. */
  async function wishedListing(overrides = {}) {
    const form = {
      title: 'Alert test wiper blades',
      category: 'Brakes',
      brand: 'Toyota',
      condition: 'New',
      price: 5000,
      stock: 1,
      images: [{ id: 'img-alert-test', url: '/images/alert-test.png' }],
      ...overrides,
    };
    const listing = await mongoose.model('Listing').create({ ...form, sellerId: 'usr-seller-1', status: 'Published' });
    const id = listing.id;
    assert.equal((await buyer('POST', '/wishlist/toggle', { listingId: id })).status, 201);
    return {
      id,
      edit: (changes) => seller('PATCH', `/listings/${id}`, { ...form, ...changes }),
      approve: () => admin('POST', `/admin/listings/${id}/moderate`, { decision: 'Approve', reason: 'Checked by the test' }),
      alerts: (title) => mongoose.model('Notification').countDocuments({ title, link: `/products/${id}` }),
    };
  }

  test('a price drop held for review is announced once, when approved', async () => {
    const { edit, approve, alerts } = await wishedListing();
    const held = await edit({ price: 4000 });
    assert.equal(held.body.listing?.status, 'Held for review', JSON.stringify(held.body));
    assert.equal(await alerts('Price Drop Alert'), 0, 'buyers cannot see the new price yet');
    assert.equal((await approve()).status, 200);
    assert.equal(await alerts('Price Drop Alert'), 1);

    // Being held again without a further price cut is not news.
    await edit({ price: 4000, title: 'Alert test wiper blades, renamed' });
    await approve();
    assert.equal(await alerts('Price Drop Alert'), 1);
  });

  test('stock added while paused is announced on reactivation', async () => {
    const { id, edit, alerts } = await wishedListing({ stock: 0 });
    assert.equal((await seller('POST', `/listings/${id}/pause`)).status, 200);
    const restocked = await edit({ stock: 4 });
    assert.equal(restocked.body.listing?.status, 'Paused', JSON.stringify(restocked.body));
    assert.equal(await alerts('Back in Stock'), 0);
    assert.equal((await seller('POST', `/listings/${id}/reactivate`)).status, 200);
    assert.equal(await alerts('Back in Stock'), 1);
  });

  test('cancelling the order for the last unit announces it is back', async () => {
    const { id, alerts } = await wishedListing();
    const other = await signIn('dual@smartautos.demo');
    const order = await other('POST', '/orders', {
      items: [{ listingId: id, quantity: 1, priceSnapshot: 5000 }],
      paymentMethod: 'Cash on Delivery',
      deliveryAddress: address,
    });
    assert.equal(order.status, 201, JSON.stringify(order.body));
    assert.equal((await other('PATCH', `/orders/${order.body.orders[0].id}/status`, { status: 'Cancelled' })).status, 200);
    assert.equal(await alerts('Back in Stock'), 1);
  });
});

describe('suspended sellers', () => {
  test('their parts are not shown to the public', async () => {
    const admin = await signIn('admin@smartautos.demo');
    const listing = await mongoose.model('Listing').create({
      sellerId: 'usr-seller-1', title: 'Suspension test grille', category: 'Body Parts', brand: 'Toyota',
      condition: 'New', price: 3000, stock: 2, status: 'Published',
    });
    const visitor = client();
    const search = async () => (await visitor('GET', '/listings?q=Suspension%20test%20grille')).body.items.length;
    const setStatus = (status) => admin('PATCH', '/admin/users/usr-seller-1/status', { status, reason: 'Checked by the test' });
    assert.equal(await search(), 1);

    assert.equal((await setStatus('Suspended')).status, 200);
    assert.equal(await search(), 0);
    assert.equal((await visitor('GET', `/listings/${listing.id}`)).status, 404);
    const check = await visitor('POST', '/compatibility/check', { listingId: listing.id, vehicle: { make: 'Toyota', model: 'Corolla', year: 2018 } });
    assert.equal(check.status, 404);
    assert.equal((await admin('GET', `/listings/${listing.id}`)).status, 200, 'an administrator can still review it');

    assert.equal((await setStatus('Active')).status, 200);
    assert.equal(await search(), 1);
  });
});
