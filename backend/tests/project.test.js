const request = require('supertest');
const app = require('../app');

const registerAndGetToken = async (userOverrides = {}) => {
  const payload = {
    name: 'Project Owner',
    email: `owner_${Date.now()}_${Math.random().toString(36).slice(2)}@tasktrack.dev`,
    password: 'Password123',
    ...userOverrides,
  };
  const res = await request(app).post('/api/auth/register').send(payload);
  return { token: res.body.token, user: res.body.user };
};

describe('Projects API (/api/projects)', () => {
  const validProject = {
    title: 'Website Redesign',
    description: 'Revamp the marketing website and improve conversion rates.',
    startDate: '2026-01-01',
    dueDate: '2026-02-15',
    status: 'Active',
    priority: 'High',
  };

  it('creates a new project for an authenticated user', async () => {
    const { token, user } = await registerAndGetToken();

    const res = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${token}`)
      .send(validProject);

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.title).toBe(validProject.title);
    expect(res.body.data.owner).toBe(user._id);
  });

  it('rejects project creation when unauthenticated or dates are invalid', async () => {
    const unauthRes = await request(app).post('/api/projects').send(validProject);
    expect(unauthRes.statusCode).toBe(401);

    const { token } = await registerAndGetToken();
    const invalidDatesRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({
        ...validProject,
        startDate: '2026-03-10',
        dueDate: '2026-03-01',
      });
    expect(invalidDatesRes.statusCode).toBe(400);
  });

  it('enforces project ownership between different users', async () => {
    const userA = await registerAndGetToken({ email: 'usera@tasktrack.dev' });
    const userB = await registerAndGetToken({ email: 'userb@tasktrack.dev' });

    const createRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${userA.token}`)
      .send(validProject);

    const projectId = createRes.body.data._id;

    const getByOtherUser = await request(app)
      .get(`/api/projects/${projectId}`)
      .set('Authorization', `Bearer ${userB.token}`);

    expect(getByOtherUser.statusCode).toBe(403);
  });

  it('returns 400 for invalid MongoDB ObjectId', async () => {
    const { token } = await registerAndGetToken();
    const res = await request(app)
      .get('/api/projects/not-a-valid-id')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(400);
  });
});
