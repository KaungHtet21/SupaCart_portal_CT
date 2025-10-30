import { useQuery, useMutation } from '@tanstack/react-query';
import { apiClient } from '../lib/api';
import { Button, Space, Table, Tag, message } from 'antd';

type Membership = {
  id: string;
  status: string;
  paymentStatus: string;
  startDate?: string;
  endDate?: string;
  user?: { firstName: string; lastName: string; email: string };
  package?: { title: string; durationDays: number };
};

export default function Memberships() {
  const { data, refetch, isLoading } = useQuery({
    queryKey: ['memberships'],
    queryFn: async () => (await apiClient.get<Membership[]>('/members/memberships')).data,
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status, paymentStatus }: { id: string; status: string; paymentStatus: string }) =>
      (await apiClient.put(`/members/memberships/${id}/status`, { status, paymentStatus })).data,
    onSuccess: () => { message.success('Updated'); refetch(); },
    onError: (e: any) => message.error(e?.response?.data?.message || 'Update failed'),
  });

  return (
    <Table rowKey="id" loading={isLoading} dataSource={data}
      columns={[
        { title: 'Member', dataIndex: 'user', render: (u) => u ? `${u.firstName} ${u.lastName}` : '-' },
        { title: 'Email', render: (_, r) => r.user?.email },
        { title: 'Package', dataIndex: 'package', render: (p) => p?.title },
        { title: 'Status', dataIndex: 'status', render: (s) => <Tag color={s === 'ACTIVE' ? 'green' : s === 'PENDING' ? 'gold' : 'red'}>{s}</Tag> },
        { title: 'Payment', dataIndex: 'paymentStatus', render: (s) => <Tag>{s}</Tag> },
        { title: 'Ends', dataIndex: 'endDate', render: (d) => d ? new Date(d).toLocaleDateString() : '-' },
        { title: 'Actions', render: (_, r) => (
          <Space>
            <Button size="small" onClick={() => updateStatus.mutate({ id: r.id, status: 'ACTIVE', paymentStatus: 'APPROVED' })}>Approve</Button>
            <Button size="small" danger onClick={() => updateStatus.mutate({ id: r.id, status: 'SUSPENDED', paymentStatus: 'REJECTED' })}>Reject</Button>
          </Space>
        ) },
      ]}
    />
  );
}


