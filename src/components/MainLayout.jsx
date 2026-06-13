import React, { useState } from 'react';
import { Layout, Menu, Button, Typography, Space, Badge } from 'antd';
import { Link, useLocation } from 'react-router-dom';
import {
  DashboardOutlined,
  BookOutlined,
  ThunderboltOutlined,
  FormOutlined,
  StarOutlined,
  HistoryOutlined,
  MenuUnfoldOutlined,
  MenuFoldOutlined,
  FireOutlined,
} from '@ant-design/icons';
import { getBookmarks } from '../utils/storage';

const { Header, Sider, Content } = Layout;
const { Title, Text } = Typography;

const MainLayout = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const bookmarks = getBookmarks();

  const menuItems = [
    {
      key: '/',
      icon: <DashboardOutlined />,
      label: <Link to="/">Tổng quan</Link>,
    },
    {
      key: '/questions',
      icon: <BookOutlined />,
      label: <Link to="/questions">Ngân hàng câu hỏi</Link>,
    },
    {
      key: '/practice',
      icon: <ThunderboltOutlined />,
      label: <Link to="/practice">Luyện tập tự do</Link>,
    },
    {
      key: '/mock',
      icon: <FormOutlined />,
      label: <Link to="/mock">Thi thử học trình</Link>,
    },
    {
      key: '/bookmarks',
      icon: (
        <Badge count={bookmarks.length} size="small" offset={[10, 0]}>
          <StarOutlined style={{ color: bookmarks.length > 0 ? '#f59e0b' : 'inherit' }} />
        </Badge>
      ),
      label: <Link to="/bookmarks">Đã đánh dấu</Link>,
    },
    {
      key: '/history',
      icon: <HistoryOutlined />,
      label: <Link to="/history">Lịch sử bài làm</Link>,
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        breakpoint="lg"
        onCollapse={(value) => setCollapsed(value)}
        width={250}
        style={{
          position: 'fixed',
          height: '100vh',
          left: 0,
          top: 0,
          bottom: 0,
          zIndex: 100,
        }}
      >
        <div style={{ 
          height: '64px', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: collapsed ? 'center' : 'flex-start',
          padding: '0 24px',
          borderBottom: '1px solid rgba(255,255,255,0.08)'
        }}>
          <Space>
            <FireOutlined style={{ fontSize: '24px', color: '#6366f1' }} />
            {!collapsed && (
              <Title level={4} style={{ color: 'white', margin: 0, fontWeight: 700, letterSpacing: '0.5px' }}>
                ExamPrep <span style={{ color: '#818cf8', fontSize: '12px' }}>v1.0</span>
              </Title>
            )}
          </Space>
        </div>
        
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          style={{ padding: '16px 0' }}
        />
      </Sider>

      <Layout style={{ marginLeft: collapsed ? 80 : 250, transition: 'all 0.2s', minHeight: '100vh' }}>
        <Header
          style={{
            padding: '0 24px',
            background: 'rgba(255, 255, 255, 0.8)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid #e2e8f0',
            position: 'sticky',
            top: 0,
            zIndex: 99,
          }}
        >
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{ fontSize: '16px', width: 64, height: 64 }}
          />

          <Space size="middle">
            <Text type="secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Badge status="processing" /> Đang trực tuyến
            </Text>
            <div style={{
              background: '#f1f5f9',
              padding: '6px 14px',
              borderRadius: '20px',
              fontWeight: 600,
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <span>Sinh viên:</span>
              <Text strong style={{ color: '#4f46e5' }}>Minh Trí</Text>
            </div>
          </Space>
        </Header>

        <Content
          style={{
            margin: '24px',
            padding: '24px',
            minHeight: 280,
            background: 'transparent',
            borderRadius: '16px',
          }}
        >
          <div className="animate-fade-in stagger-1">
            {children}
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
