const request = require('supertest');
const app = require('../app');

const createAuthenticatedProject = async () => {
  const authRes = await request(app).post('/api/auth/register').send({
    name: 'Task Tester',
    email: `tester_${Date.now()}_${Math.random().toString(36).slice(2)}@tasktrack.dev`,
    password: 'Password123',
  });
  const token = authRes.body.token;

  const projRes = await request(app)
    .post('/api/projects')
    .set('Authorization', `Bearer ${token}`)
    .send({
      title: 'API Integration',
      description: 'Core backend endpoints',
      startDate: '2026-01-01',
      dueDate: '2026-03-01',
      status: 'Active',
      priority: 'High',
    });

  return { token, projectId: projRes.body.data._id };
};

describe('Tasks & Dashboard API (/api/tasks, /api/dashboard)', () => {
  it('creates a task, updates its status via PATCH, and reflects in dashboard stats', async () => {
    const { token, projectId } = await createAuthenticatedProject();

    const createTaskRes = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Implement JWT Guard',
        description: 'Protect private endpoints',
        project: projectId,
        priority: 'High',
        status: 'Pending',
        dueDate: '2026-02-01',
      });

    expect(createTaskRes.statusCode).toBe(201);
    const taskId = createTaskRes.body.data._id;

    const patchRes = await request(app)
      .patch(`/api/tasks/${taskId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Completed' });

    expect(patchRes.statusCode).toBe(200);
    expect(patchRes.body.data.status).toBe('Completed');

    const dashRes = await request(app)
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${token}`);

    expect(dashRes.statusCode).toBe(200);
    expect(dashRes.body.data.summary.totalProjects).toBe(1);
    expect(dashRes.body.data.summary.totalTasks).toBe(1);
    expect(dashRes.body.data.summary.completedTasks).toBe(1);
  });
});
