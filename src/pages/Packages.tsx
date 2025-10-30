import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiClient } from '../lib/api';
import { Button, Form, Input, InputNumber, Modal, Space, Table, Tag, message } from 'antd';
import { useAppDispatch } from '../store';
import { logout as logoutAction } from '../store/authSlice';
import { useNavigate } from 'react-router-dom';

type Package = {
  id: string;
  title: string;
  description?: string;
  price: number;
  durationDays: number;
  isActive: boolean;
};

export default function Packages() {
  const [open, setOpen] = useState(false);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { data, refetch, isLoading } = useQuery({
    queryKey: ['packages'],
    queryFn: async () => (await apiClient.get<Package[]>('/members/packages')).data,
  });

  const createMutation = useMutation({
    mutationFn: async (payload: Omit<Package, 'id' | 'isActive'>) =>
      (await apiClient.post('/members/packages', payload)).data,
    onSuccess: () => {
      message.success('Package created');
      setOpen(false);
      refetch();
    },
    onError: (e: any) => message.error(e?.response?.data?.message || 'Failed to create'),
  });

  const logout = () => {
    dispatch(logoutAction());
    message.success('Logged out');
    navigate('/login', { replace: true });
  }

  return (
    <div>
      <Space style={{ marginBottom: 16 }}>
        <Button type="primary" onClick={() => setOpen(true)}>New Package</Button>
      </Space>
      <Space style={{ marginBottom: 16 }}>
        <Button type="primary" onClick={() => logout()}>Logout</Button>
      </Space>
      <Table rowKey="id" loading={isLoading} dataSource={data} columns={[
        { title: 'Title', dataIndex: 'title' },
        { title: 'Price', dataIndex: 'price', render: (v) => `$${v}` },
        { title: 'Duration (days)', dataIndex: 'durationDays' },
        { title: 'Active', dataIndex: 'isActive', render: (v: boolean) => v ? <Tag color="green">Yes</Tag> : <Tag>No</Tag> },
      ]} />

      <Modal title="Create Package" open={open} onCancel={() => setOpen(false)} footer={null} destroyOnClose>
        <Form layout="vertical" onFinish={(values) => createMutation.mutate(values)}>
          <Form.Item name="title" label="Title" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="description" label="Description"><Input.TextArea rows={3} /></Form.Item>
          <Form.Item name="price" label="Price" rules={[{ required: true }]}>
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="durationDays" label="Duration (days)" rules={[{ required: true }]}>
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={createMutation.isPending} block>
            Create
          </Button>
        </Form>
      </Modal>
    </div>
  );
}


