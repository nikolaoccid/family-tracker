import { createTestApp, register, TestApp, unique } from '../support/app';

describe('accounts', () => {
  let t: TestApp;
  beforeAll(async () => {
    t = await createTestApp();
  });
  afterAll(() => t.app.close());

  it('registers, logs in and reads the profile without leaking the password hash', async () => {
    const email = `${unique('login')}@example.com`;
    const created = await t.http().post('/users').send({ email, password: 'Passw0rd!e2e', name: 'Ana' }).expect(201);
    expect(created.body.user.passwordHash).toBeUndefined();
    const login = await t.http().post('/auth/login/jwt').send({ email, password: 'Passw0rd!e2e' }).expect(201);
    const me = await t.http().get('/users/me').set('Authorization', `Bearer ${login.body.token}`).expect(200);
    expect(me.body).toMatchObject({ email, name: 'Ana', isPremium: false });
    expect(me.body.passwordHash).toBeUndefined();
  });

  it('refuses a wrong password with the same message as an unknown user', async () => {
    const a = await register(t, 'wrongpw');
    const wrong = await t.http().post('/auth/login/jwt').send({ email: a.email, password: 'nope' }).expect(401);
    const unknown = await t
      .http()
      .post('/auth/login/jwt')
      .send({ email: 'ghost@example.com', password: 'nope' })
      .expect(401);
    expect(wrong.body.message).toBe(unknown.body.message);
  });

  it('treats registering an existing email with the right password as a login, and refuses a wrong one', async () => {
    const a = await register(t, 'again');
    await t.http().post('/users').send({ email: a.email, password: 'Passw0rd!e2e' }).expect(201);
    await t.http().post('/users').send({ email: a.email, password: 'different' }).expect(401);
  });

  it('only updates editable profile fields', async () => {
    const a = await register(t, 'profile');
    const res = await t
      .http()
      .put('/users/profile')
      .set(a.auth)
      .send({ name: 'Renamed', isPremium: true, userRole: 'admin', email: 'other@example.com' })
      .expect(200);
    expect(res.body).toMatchObject({ name: 'Renamed', isPremium: false, userRole: 'standard-user', email: a.email });
  });

  it('does not reveal whether an email has an account on password reset', async () => {
    const a = await register(t, 'reset');
    await t.http().post('/users/reset-password').send({ email: a.email }).expect(201);
    await t.http().post('/users/reset-password').send({ email: 'ghost@example.com' }).expect(201);
    expect(t.mail.resets).toEqual([a.email]);
  });

  it('rejects an invalid reset token with 400', async () => {
    await t.http().post('/users/complete-reset').send({ token: 'garbage', newPassword: 'x' }).expect(400);
  });

  it('keeps the user list to admins', async () => {
    const a = await register(t, 'notadmin');
    await t.http().get('/users').set(a.auth).expect(403);
  });
});
