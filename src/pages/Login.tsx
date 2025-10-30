import { useState } from 'react';
import { Button, Card, Form, Input, Typography, message } from 'antd';
import styled from 'styled-components';
import { apiClient } from '../lib/api';
import { useAppDispatch } from '../store';
import { setCredentials } from '../store/authSlice';

const Center = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
`;

export default function Login() {
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: { email: string; password: string }) => {
    try {
      setLoading(true);
      const { data } = await apiClient.post('/auth/login', values);
      dispatch(setCredentials(data));
      message.success('Logged in');
      window.location.href = '/';
    } catch (e: any) {
      message.error(e?.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Center>
      <Card title="Admin Login" style={{ width: 360 }}>
        <Typography.Paragraph>Use your admin or regular account.</Typography.Paragraph>
        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
            <Input placeholder="admin@example.com" />
          </Form.Item>
          <Form.Item name="password" label="Password" rules={[{ required: true }]}> 
            <Input.Password placeholder="••••••••" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={loading}>
            Sign in
          </Button>
        </Form>
      </Card>
    </Center>
  );
}


