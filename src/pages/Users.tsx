import { useQuery, useMutation } from '@tanstack/react-query';
import { apiClient } from '../lib/api';
import { Button, Select, Space, Table, message } from 'antd';

type User = { id: string; email: string; firstName: string; lastName: string; role: string };

export default function Users() {
  const { data, refetch, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: async () => (await apiClient.get<User[]>('/admin/users')).data,
  });

  const updateRole = useMutation({
    mutationFn: async ({ id, role }: { id: string; role: string }) =>
      (await apiClient.put(`/admin/users/${id}/role`, { role })).data,
    onSuccess: () => { message.success('Role updated'); refetch(); },
    onError: (e: any) => message.error(e?.response?.data?.message || 'Failed to update role'),
  });

  return (
    <Table rowKey="id" loading={isLoading} dataSource={data}
      columns={[
        { title: 'Name', render: (_, r: User) => `${r.firstName} ${r.lastName}` },
        { title: 'Email', dataIndex: 'email' },
        { title: 'Role', dataIndex: 'role' },
        { title: 'Actions', render: (_, r: User) => (
          <Space>
            <Select
              size="small"
              defaultValue={r.role}
              style={{ width: 140 }}
              options={[{ value: 'USER', label: 'USER' }, { value: 'ADMIN', label: 'ADMIN' }]}
              onChange={(role) => updateRole.mutate({ id: r.id, role })}
            />
          </Space>
        ) },
      ]}
    />
  );
}


