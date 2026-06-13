import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Statistic, Typography, Button, Table, Tag, Space, Alert } from 'antd';
import {
  BookOutlined,
  ThunderboltOutlined,
  FormOutlined,
  StarOutlined,
  RiseOutlined,
  ArrowRightOutlined,
} from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { getDashboardStats } from '../utils/storage';
import DashboardCharts from '../components/DashboardCharts';
import dayjs from 'dayjs';

const { Title, Paragraph, Text } = Typography;

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    setStats(getDashboardStats());
  }, []);

  if (!stats) return null;

  const cardStyle = {
    borderRadius: '16px',
  };

  const recentColumns = [
    {
      title: 'Kiểu bài làm',
      dataIndex: 'type',
      key: 'type',
      render: (type) => (
        <Tag color={type === 'Practice' ? 'cyan' : 'purple'} style={{ fontWeight: 600 }}>
          {type === 'Practice' ? 'Luyện tập' : 'Thi thử'}
        </Tag>
      ),
    },
    {
      title: 'Phần thi',
      dataIndex: 'category',
      key: 'category',
      ellipsis: true,
      render: (cat) => <Text strong>{cat}</Text>,
    },
    {
      title: 'Thời điểm hoàn thành',
      dataIndex: 'completedAt',
      key: 'completedAt',
      render: (time) => dayjs(time).format('DD/MM/YYYY HH:mm'),
    },
    {
      title: 'Số câu đúng',
      key: 'accuracy',
      render: (_, record) => (
        <Text>
          <Text strong style={{ color: '#10b981' }}>{record.correct}</Text> / {record.total}
        </Text>
      ),
    },
    {
      title: 'Điểm số',
      dataIndex: 'score',
      key: 'score',
      render: (score) => {
        let color = '#ef4444';
        if (score >= 80) color = '#10b981';
        else if (score >= 50) color = '#f59e0b';
        return <Text strong style={{ color, fontSize: '15px' }}>{score}%</Text>;
      },
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: () => (
        <Button type="link" size="small" onClick={() => navigate('/history')}>
          Xem chi tiết
        </Button>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <Title level={2} style={{ margin: 0, fontWeight: 800 }}>
            Chào mừng bạn quay lại, <span className="gradient-text">Minh Trí</span>!
          </Title>
          <Paragraph type="secondary" style={{ margin: 0, marginTop: '4px' }}>
            Hôm nay bạn muốn củng cố kiến thức gì? Hãy xem các số liệu tiến trình của mình bên dưới.
          </Paragraph>
        </div>
        <Space>
          <Button type="primary" size="large" icon={<ThunderboltOutlined />} onClick={() => navigate('/practice')}>
            Luyện tập ngay
          </Button>
          <Button size="large" icon={<FormOutlined />} onClick={() => navigate('/mock')}>
            Vào thi thử
          </Button>
        </Space>
      </div>

      {stats.totalQuestions === 0 && (
        <Alert
          message="Ngân hàng câu hỏi trống!"
          description={
            <span>
              Cơ sở dữ liệu chưa có câu hỏi nào. Hãy truy cập vào{' '}
              <Link to="/questions">Ngân hàng câu hỏi</Link> để tải lên tệp tin DOCX đề thi và kích hoạt hệ thống!
            </span>
          }
          type="warning"
          showIcon
          closable
          style={{ marginBottom: '24px', borderRadius: '12px' }}
        />
      )}

      {/* Stats Cards Row */}
      <div className="stats-grid animate-fade-in stagger-2">
        <Card style={cardStyle}>
          <div className="stat-widget-card">
            <div>
              <Text type="secondary" strong>Tổng số câu hỏi</Text>
              <Title level={3} style={{ margin: 0, marginTop: 4, fontWeight: 800 }}>{stats.totalQuestions}</Title>
            </div>
            <div className="stat-widget-icon" style={{ background: 'rgba(99, 102, 241, 0.1)', color: '#6366f1' }}>
              <BookOutlined />
            </div>
          </div>
        </Card>

        <Card style={cardStyle}>
          <div className="stat-widget-card">
            <div>
              <Text type="secondary" strong>Lượt luyện tập</Text>
              <Title level={3} style={{ margin: 0, marginTop: 4, fontWeight: 800 }}>{stats.totalPractice}</Title>
            </div>
            <div className="stat-widget-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
              <ThunderboltOutlined />
            </div>
          </div>
        </Card>

        <Card style={cardStyle}>
          <div className="stat-widget-card">
            <div>
              <Text type="secondary" strong>Lượt thi thử</Text>
              <Title level={3} style={{ margin: 0, marginTop: 4, fontWeight: 800 }}>{stats.totalMock}</Title>
            </div>
            <div className="stat-widget-icon" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>
              <FormOutlined />
            </div>
          </div>
        </Card>

        <Card style={cardStyle}>
          <div className="stat-widget-card">
            <div>
              <Text type="secondary" strong>Điểm số trung bình</Text>
              <Title level={3} style={{ margin: 0, marginTop: 4, fontWeight: 800 }}>{stats.averageScore}%</Title>
            </div>
            <div className="stat-widget-icon" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>
              <RiseOutlined />
            </div>
          </div>
        </Card>
      </div>

      {/* Analytics Charts */}
      <div className="animate-fade-in stagger-3" style={{ marginBottom: '24px' }}>
        <DashboardCharts
          trendData={stats.lineChartData}
          accuracyData={stats.pieChartData}
          categoryData={stats.barChartData}
        />
      </div>

      {/* Recent Activities */}
      <Card
        className="animate-fade-in stagger-4"
        title={<span style={{ fontWeight: 700 }}>Hoạt động làm bài gần đây</span>}
        extra={
          <Button type="link" onClick={() => navigate('/history')}>
            Xem tất cả lịch sử <ArrowRightOutlined />
          </Button>
        }
      >
        <Table
          dataSource={stats.recentActivities}
          columns={recentColumns}
          rowKey="id"
          pagination={false}
          locale={{ emptyText: 'Chưa có hoạt động nào được ghi nhận.' }}
        />
      </Card>
    </div>
  );
};

export default Dashboard;
