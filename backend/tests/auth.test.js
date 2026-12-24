const request = require('supertest');
const app = require('../app');
const User = require('../models/User');

describe('Authentication API (/api/auth)', () => {
  const validUser = {
    name: 'Alex Morgan',
    email: 'alex@tasktrack.dev',
    password: 'Password123',
  };

  describe('POST /api/auth/register', () => {
    it('registers a new user, hashes password, and returns JWT token', async () => {
      const res = await request(app).post('/api/auth/register').send(validUser);

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
      expect(res.body.user).toMatchObject({
        name: validUser.name,
        email: validUser.email,
      });
      expect(res.body.user.password).toBeUndefined();

      const savedUser = await User.findOne({ email: validUser.email }).select('+password');
      expect(savedUser).not.toBeNull();
      expect(savedUser.password).not.toBe(validUser.password);
    });

    it('rejects duplicate email registration with 409', async () => {
      await request(app).post('/api/auth/register').send(validUser);
      const res = await request(app).post('/api/auth/register').send(validUser);

      expect(res.statusCode).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it('rejects invalid email and weak password with 400', async () => {
      const badEmailRes = await request(app).post('/api/auth/register').send({
        name: 'Alex',
        email: 'not-an-email',
        password: 'Password123',
      });
      expect(badEmailRes.statusCode).toBe(400);

      const weakPassRes = await request(app).post('/api/auth/register').send({
        name: 'Alex',
        email: 'alex2@tasktrack.dev',
        password: 'abc',
      });
      expect(weakPassRes.statusCode).toBe(400);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send(validUser);
    });

    it('logs in a registered user and returns a JWT token', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: validUser.email,
        password: validUser.password,
      });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.email).toBe(validUser.email);
      expect(res.body.user.password).toBeUndefined();
    });

    it('rejects incorrect credentials with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: validUser.email,
        password: 'WrongPassword1',
      });

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/auth/me', () => {
    it('returns authenticated user profile when valid token is provided', async () => {
      const registerRes = await request(app).post('/api/auth/register').send(validUser);
      const token = registerRes.body.token;

      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.user.email).toBe(validUser.email);
    });

    it('blocks unauthenticated requests with 401', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.statusCode).toBe(401);
    });
  });
});
