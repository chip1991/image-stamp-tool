

export const mockPlatformDepartments: any[] = [
  { 
    id: 'pd-001', 
    tenantId: 'platform', 
    parentId: null, 
    name: '平台运营部', 
    code: 'POP', 
    order: 1,
    createdAt: '2023-01-01T00:00:00Z',
    description: '核心平台运营团队'
  },
  { 
    id: 'pd-002', 
    tenantId: 'platform', 
    parentId: 'pd-001', 
    name: '客户成功部', 
    code: 'CS', 
    order: 1,
    leaderId: 'u-001',
    createdAt: '2023-01-01T00:00:00Z',
    description: '确保客户满意度'
  },
  { 
    id: 'pd-003', 
    tenantId: 'platform', 
    parentId: 'pd-001', 
    name: '技术支持部', 
    code: 'TS', 
    order: 2,
    createdAt: '2023-01-01T00:00:00Z'
  },
  { 
    id: 'pd-004', 
    tenantId: 'platform', 
    parentId: null, 
    name: '产品研发部', 
    code: 'R&amp;D', 
    order: 2,
    createdAt: '2023-01-01T00:00:00Z'
  },
  { 
    id: 'pd-005', 
    tenantId: 'platform', 
    parentId: 'pd-004', 
    name: '平台工程部', 
    code: 'PE', 
    order: 1,
    createdAt: '2023-02-01T00:00:00Z'
  },
  { 
    id: 'pd-006', 
    tenantId: 'platform', 
    parentId: 'pd-004', 
    name: '质量保证部', 
    code: 'QA', 
    order: 2,
    createdAt: '2023-02-01T00:00:00Z'
  }
];
