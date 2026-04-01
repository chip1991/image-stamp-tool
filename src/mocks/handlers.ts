import { http, HttpResponse } from 'msw';
import { simulateNetwork } from './utils';
import { users } from './userData';

import { mockRoles, mockPermissions } from './roleData';
import { mockModelConfig, mockAgentConfigs } from './modelConfigData';

export const handlers = [
  // ... existing imports ...

  // Auth Handlers
  http.post('/api/auth/login', async ({ request }) => {
    const { email, password } = await request.json() as any;

    if (email && password) {
      await simulateNetwork();
      
      return HttpResponse.json({
        access_token: 'mock-login-token-' + Date.now(),
        user: {
          id: '1',
          username: 'Demo User',
          email: email,
          role: 'admin',
          status: 'active',
          avatar: '/assets/images/avatar.png',
          createdAt: new Date().toISOString()
        }
      });
    }
    
    return new HttpResponse(null, { status: 401 });
  }),

  http.get('/api/auth/profile', async () => {
    await simulateNetwork();
    return HttpResponse.json({
      id: '1',
      username: 'Demo User',
      email: 'demo@example.com',
      role: 'admin',
      status: 'active',
      avatar: '/assets/images/avatar.png',
      createdAt: new Date().toISOString()
    });
  }),


  // Dashboard Handlers
  http.get('/api/dashboard', async () => {
    await simulateNetwork();

    return HttpResponse.json({
      stats: {
        revenue: { title: 'dashboard.stats.revenue.title', value: 45231.89, change: 20.1, trend: 'up', period: 'dashboard.stats.revenue.period' },
        subscriptions: { title: 'dashboard.stats.subscriptions.title', value: 2350, change: 180.1, trend: 'up', period: 'dashboard.stats.subscriptions.period' },
        sales: { title: 'dashboard.stats.sales.title', value: 12234, change: 19, trend: 'up', period: 'dashboard.stats.sales.period' },
        activeNow: { title: 'dashboard.stats.activeNow.title', value: 573, change: 201, trend: 'up', period: 'dashboard.stats.activeNow.period' }
      },
      recentSales: [
        { id: 1, name: 'Olivia Martin', email: 'olivia.martin@email.com', amount: 1999.00 },
        { id: 2, name: 'Jackson Lee', email: 'jackson.lee@email.com', amount: 39.00 },
        { id: 3, name: 'Isabella Nguyen', email: 'isabella.nguyen@email.com', amount: 299.00 },
        { id: 4, name: 'William Kim', email: 'will@email.com', amount: 99.00 },
        { id: 5, name: 'Sofia Davis', email: 'sofia.davis@email.com', amount: 39.00 },
      ]
    });
  }),

  // User Handlers
  http.get('/api/users', async ({ request }) => {
    await simulateNetwork();
    
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') || 1);
    const pageSize = Number(url.searchParams.get('pageSize') || 10);
    const search = url.searchParams.get('search') || '';
    const sortField = url.searchParams.get('sortField');
    const sortOrder = url.searchParams.get('sortOrder');

    let filteredUsers = [...users];

    if (search) {
      const lowerSearch = search.toLowerCase();
      filteredUsers = filteredUsers.filter(u => 
        u.name.toLowerCase().includes(lowerSearch) || 
        u.email.toLowerCase().includes(lowerSearch) ||
        u.roleName?.toLowerCase().includes(lowerSearch)
      );
    }

    if (sortField) {
      filteredUsers.sort((a, b) => {
        const aValue = (a as any)[sortField];
        const bValue = (b as any)[sortField];
        if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
        return 0;
      });
    }

    const total = filteredUsers.length;
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const paginatedUsers = filteredUsers.slice(start, end).map(u => ({
      ...u,
      role: u.roleId === 'r1' ? 'admin' : (u.roleId === 'r2' ? 'manager' : 'user')
    }));

    return HttpResponse.json({
      data: paginatedUsers,
      total,
      page,
      pageSize,
      success: true
    });
  }),
  
  http.delete('/api/users/:id', async () => {
    await simulateNetwork();
    return HttpResponse.json({ success: true });
  }),
  
  http.post('/api/users', async () => {
     await simulateNetwork();
     return HttpResponse.json({ success: true });
  }),

  http.put('/api/users/:id', async () => {
     await simulateNetwork();
     return HttpResponse.json({ success: true });
  }),

  // Role Handlers
  http.get('/api/platform/roles', async ({ request }) => {
    await simulateNetwork();
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') || 1);
    const pageSize = Number(url.searchParams.get('pageSize') || 10);
    const search = url.searchParams.get('search') || '';

    let roles = mockRoles.filter(r => r.type === 'platform');

    if (search) {
      const lowerSearch = search.toLowerCase();
      roles = roles.filter(r => 
        r.name.toLowerCase().includes(lowerSearch) || 
        r.code.toLowerCase().includes(lowerSearch)
      );
    }

    const total = roles.length;
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const paginatedRoles = roles.slice(start, end);

    return HttpResponse.json({
      items: paginatedRoles,
      total,
      page,
      pageSize
    });
  }),

  http.post('/api/platform/roles', async ({ request }) => {
    await simulateNetwork();
    const data = await request.json() as any;
    const newRole = {
      ...data,
      id: `role-${Date.now()}`,
      type: 'platform',
      isSystem: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    mockRoles.unshift(newRole);
    return HttpResponse.json(newRole);
  }),

  http.put('/api/platform/roles/:id', async ({ request, params }) => {
    await simulateNetwork();
    const data = await request.json() as any;
    const roleIndex = mockRoles.findIndex(r => r.id === params.id);
    
    if (roleIndex === -1) {
      return new HttpResponse(null, { status: 404 });
    }
    
    mockRoles[roleIndex] = {
      ...mockRoles[roleIndex],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    
    return HttpResponse.json(mockRoles[roleIndex]);
  }),

  http.delete('/api/platform/roles/:id', async ({ params }) => {
    await simulateNetwork();
    const roleIndex = mockRoles.findIndex(r => r.id === params.id);
    
    if (roleIndex === -1) {
      return new HttpResponse(null, { status: 404 });
    }
    
    mockRoles.splice(roleIndex, 1);
    return new HttpResponse(null, { status: 200 });
  }),



  http.get('/api/permissions', async () => {
     await simulateNetwork();
     return HttpResponse.json(mockPermissions);
   }),
  // External Services
  http.get('https://i.pravatar.cc/*', () => {
    return new HttpResponse(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="#ddd"><circle cx="50" cy="50" r="50"/></svg>',
      {
        headers: {
          'Content-Type': 'image/svg+xml',
        },
      }
    );
  }),

  // Verification Code Handlers
  http.post('/api/verification-code/send', async ({ request }) => {
    const { email, type } = await request.json() as any;
    await simulateNetwork();
    
    console.log(`[Mock] Sending verification code to ${email} for ${type}`);
    
    return HttpResponse.json({
      success: true,
      message: '验证码已发送，请查看您的邮箱（测试环境：验证码为 123456）'
    });
  }),

  http.post('/api/verification-code/verify', async ({ request }) => {
    const { code } = await request.json() as any;
    await simulateNetwork();
    
    const isValid = code === '123456';
    
    return HttpResponse.json({
      valid: isValid
    });
  }),

  // Auth Registration with Code
  http.post('/api/auth/register-with-code', async ({ request }) => {
    const { email, name, code } = await request.json() as any;
    await simulateNetwork();
    
    if (code !== '123456') {
      return new HttpResponse(
        JSON.stringify({ message: '验证码无效或已过期' }),
        { status: 400 }
      );
    }
    
    return HttpResponse.json({
      access_token: 'mock-register-token-' + Date.now(),
      user: {
        id: 'new-user-' + Date.now(),
        username: name,
        email: email,
        role: 'user',
        status: 'active',
        avatar: '/assets/images/avatar.png',
        createdAt: new Date().toISOString()
      }
    });
  }),

  // Forgot Password
  http.post('/api/auth/forgot-password', async ({ request }) => {
    const { email } = await request.json() as any;
    await simulateNetwork();
    
    console.log(`[Mock] Sending password reset code to ${email}`);
    
    return HttpResponse.json({
      success: true,
      message: '重置密码验证码已发送，请查看您的邮箱（测试环境：验证码为 123456）'
    });
  }),

  // Reset Password
  http.post('/api/auth/reset-password', async ({ request }) => {
    const { code } = await request.json() as any;
    await simulateNetwork();
    
    if (code !== '123456') {
      return new HttpResponse(
        JSON.stringify({ message: '验证码无效或已过期' }),
        { status: 400 }
      );
    }
    
    return HttpResponse.json({
      success: true,
      message: '密码重置成功，请使用新密码登录'
    });
  }),

  // Model Config Handlers
  http.get('/api/model-configs', async () => {
    await simulateNetwork();
    return HttpResponse.json([mockModelConfig]);
  }),

  http.get('/api/model-configs/:id', async ({ params }) => {
    await simulateNetwork();
    if (params.id === mockModelConfig.id) {
      return HttpResponse.json(mockModelConfig);
    }
    return new HttpResponse(null, { status: 404 });
  }),

  http.post('/api/model-configs', async ({ request }) => {
    await simulateNetwork();
    const data = await request.json() as any;
    const newConfig = {
      ...data,
      id: `model-config-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    return HttpResponse.json(newConfig);
  }),

  http.put('/api/model-configs/:id', async ({ request, params }) => {
    await simulateNetwork();
    const data = await request.json() as any;
    return HttpResponse.json({
      ...mockModelConfig,
      ...data,
      id: params.id,
      updatedAt: new Date().toISOString(),
    });
  }),

  http.delete('/api/model-configs/:id', async () => {
    await simulateNetwork();
    return new HttpResponse(null, { status: 200 });
  }),

  http.post('/api/model-configs/:id/test-connection', async () => {
    await simulateNetwork();
    return HttpResponse.json({
      success: true,
      message: '连接测试成功'
    });
  }),

  // Agent Config Handlers
  http.get('/api/agent-configs', async () => {
    await simulateNetwork();
    return HttpResponse.json(mockAgentConfigs);
  }),

  http.get('/api/agent-configs/:id', async ({ params }) => {
    await simulateNetwork();
    const agent = mockAgentConfigs.find(a => a.id === params.id);
    if (agent) {
      return HttpResponse.json(agent);
    }
    return new HttpResponse(null, { status: 404 });
  }),

  http.post('/api/agent-configs', async ({ request }) => {
    await simulateNetwork();
    const data = await request.json() as any;
    const newAgent = {
      ...data,
      id: `agent-config-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    return HttpResponse.json(newAgent);
  }),

  http.put('/api/agent-configs/:id', async ({ request, params }) => {
    await simulateNetwork();
    const data = await request.json() as any;
    const agentIndex = mockAgentConfigs.findIndex(a => a.id === params.id);
    if (agentIndex !== -1) {
      mockAgentConfigs[agentIndex] = {
        ...mockAgentConfigs[agentIndex],
        ...data,
        updatedAt: new Date().toISOString(),
      };
      return HttpResponse.json(mockAgentConfigs[agentIndex]);
    }
    return HttpResponse.json({
      ...mockAgentConfigs[0],
      ...data,
      id: params.id,
      updatedAt: new Date().toISOString(),
    });
  }),

  http.delete('/api/agent-configs/:id', async () => {
    await simulateNetwork();
    return new HttpResponse(null, { status: 200 });
  }),

  // 已禁用此 Mock 处理器，现在请求会转发到真实后端
  // http.post('/api/agent-configs/:id/test', async ({ request }) => {
  //   await simulateNetwork();
  //   const data = await request.json() as any;
  //   return HttpResponse.json({
  //     success: true,
  //     message: '测试成功',
  //     output: `智能体已收到您的输入: "${data.input}"`
  //   });
  // }),
];
