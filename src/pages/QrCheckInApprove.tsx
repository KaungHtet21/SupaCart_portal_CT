import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiClient } from '../lib/api';
import { Button, Card, Result, Space, Typography, message } from 'antd';

export default function QrCheckInApprove() {
  const { token } = useParams<{ token: string }>();
  const nav = useNavigate();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['qr-session', token],
    queryFn: async () => (await apiClient.get(`/members/checkin/qr/${token}`)).data,
    enabled: !!token,
  });

  const decide = useMutation({
    mutationFn: async (approve: boolean) => (await apiClient.post(`/members/checkin/qr/${token}/decision`, { approve })).data,
    onSuccess: (res) => {
      if (res?.status === 'DENIED') {
        message.info('Denied');
      } else {
        message.success('Check-in allowed');
      }
      nav('/checkin');
    },
    onError: (e: any) => message.error(e?.response?.data?.message || 'Action failed'),
  });

  if (isLoading) return <Card>Loading...</Card>;
  if (isError || !data) return <Result status="error" title="Invalid or expired QR" />;

  return (
    <Card title="QR Check-in Approval" style={{ maxWidth: 520 }}>
      <Typography.Paragraph>
        Member: <b>{data.user.firstName} {data.user.lastName}</b> ({data.user.email})
      </Typography.Paragraph>
      <Typography.Paragraph>
        Expires at: {new Date(data.expiresAt).toLocaleString()}
      </Typography.Paragraph>
      <Space>
        <Button type="primary" onClick={() => decide.mutate(true)} loading={decide.isPending}>Approve</Button>
        <Button danger onClick={() => decide.mutate(false)} loading={decide.isPending}>Deny</Button>
      </Space>
    </Card>
  );
}


