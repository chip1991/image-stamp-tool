

export const mockDepartments: any[] = [
  { 
    id: 'd-101', 
    tenantId: 't-001', 
    parentId: null, 
    name: '总部', 
    code: 'HQ', 
    order: 1,
    createdAt: '2023-01-01T00:00:00Z'
  },
  { 
    id: 'd-102', 
    tenantId: 't-001', 
    parentId: 'd-101', 
    name: '研发中心', 
    code: 'RD', 
    order: 1,
    leaderId: 'u-002',
    createdAt: '2023-01-01T00:00:00Z'
  },
  { 
    id: 'd-103', 
    tenantId: 't-001', 
    parentId: 'd-101', 
    name: '市场与销售', 
    code: 'SM', 
    order: 2,
    createdAt: '2023-01-01T00:00:00Z'
  },
  { 
    id: 'd-104', 
    tenantId: 't-001', 
    parentId: 'd-102', 
    name: '前端团队', 
    code: 'FE', 
    order: 1,
    createdAt: '2023-01-01T00:00:00Z'
  },
  { 
    id: 'd-105', 
    tenantId: 't-001', 
    parentId: 'd-102', 
    name: '后端团队', 
    code: 'BE', 
    order: 2,
    createdAt: '2023-01-01T00:00:00Z'
  },
  { 
    id: 'd-106', 
    tenantId: 't-001', 
    parentId: 'd-103', 
    name: '国内销售', 
    code: 'SM-D', 
    order: 1,
    createdAt: '2023-02-01T00:00:00Z'
  },
  { 
    id: 'd-107', 
    tenantId: 't-001', 
    parentId: 'd-103', 
    name: '海外销售', 
    code: 'SM-I', 
    order: 2,
    createdAt: '2023-02-01T00:00:00Z'
  },
  { 
    id: 'd-108', 
    tenantId: 't-001', 
    parentId: 'd-101', 
    name: '人力资源部', 
    code: 'HR', 
    order: 3,
    createdAt: '2023-01-05T00:00:00Z'
  },
  { 
    id: 'd-109', 
    tenantId: 't-001', 
    parentId: 'd-101', 
    name: '财务部', 
    code: 'FIN', 
    order: 4,
    createdAt: '2023-01-05T00:00:00Z'
  },
  { 
    id: 'd-201', 
    tenantId: 't-002', 
    parentId: null, 
    name: '综合管理部', 
    code: 'GM', 
    order: 1,
    createdAt: '2023-06-15T00:00:00Z'
  },
  { 
    id: 'd-202', 
    tenantId: 't-002', 
    parentId: 'd-201', 
    name: '产品中心', 
    code: 'PROD', 
    order: 1,
    createdAt: '2023-06-15T00:00:00Z'
  },
  { 
    id: 'd-203', 
    tenantId: 't-002', 
    parentId: 'd-201', 
    name: '工程研发部', 
    code: 'ENG', 
    order: 2,
    createdAt: '2023-06-15T00:00:00Z'
  }
];
