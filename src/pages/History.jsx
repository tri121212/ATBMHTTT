import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Typography, Space, Tag, Popconfirm, Row, Col, Statistic, DatePicker, message, Empty } from 'antd';
import { DeleteOutlined, FileDoneOutlined, HistoryOutlined, TrophyOutlined, BarChartOutlined } from '@ant-design/icons';
import { getHistory, deleteHistoryRecord } from '../utils/storage';
import dayjs from 'dayjs';

const { Title, Paragraph, Text } = Typography;
const { RangePicker } = DatePicker;

const History = () => {
  const [historyData, setHistoryData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [dateRange, setDateRange] = useState(null);

  // Statistics State
  const [stats, setStats] = useState({
    avgScore: 0,
    bestScore: 0,
    totalCompleted: 0
  });

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = () => {
    const data = getHistory();
    setHistoryData(data);
    setFilteredData(data);
    calculateStats(data);
  };

  const calculateStats = (data) => {
    if (data.length === 0) {
      setStats({ avgScore: 0, bestScore: 0, totalCompleted: 0 });
      return;
    }

    const total = data.length;
    const sum = data.reduce((acc, item) => acc + item.score, 0);
    const avg = Math.round(sum / total);
    const max = Math.max(...data.map(item => item.score));

    setStats({
      avgScore: avg,
      bestScore: max,
      totalCompleted: total
    });
  };

  // Date Filter handler
  const handleDateFilterChange = (dates) => {
    setDateRange(dates);
    if (!dates) {
      setFilteredData(historyData);
      return;
    }

    const [start, end] = dates;
    const filtered = historyData.filter(item => {
      const date = dayjs(item.completedAt);
      return (date.isAfter(start, 'day') || date.isSame(start, 'day')) && 
             (date.isBefore(end, 'day') || date.isSame(end, 'day'));
    });
    setFilteredData(filtered);
  };

  const handleDeleteRecord = (id) => {
    deleteHistoryRecord(id);
    message.success('Đã xóa lịch sử làm bài.');
    loadHistory();
  };

  const columns = [
    {
      title: 'Kiểu bài làm',
      dataIndex: 'examType',
      key: 'examType',
      render: (type) => (
        <Tag color={type === 'Practice' ? 'cyan' : 'purple'} style={{ fontWeight: 600 }}>
          {type === 'Practice' ? 'Luyện tập' : 'Thi thử'}
        </Tag>
      ),
    },
    {
      title: 'Phần thi / Category',
      dataIndex: 'category',
      key: 'category',
      render: (cat) => <Text strong>{cat}</Text>
    },
    {
      title: 'Thời điểm hoàn thành',
      dataIndex: 'completedAt',
      key: 'completedAt',
      render: (date) => dayjs(date).format('DD/MM/YYYY HH:mm'),
    },
    {
      title: 'Đúng / Tổng số câu',
      key: 'accuracy',
      render: (_, record) => (
        <Text>
          <Text strong style={{ color: '#10b981' }}>{record.correctAnswers}</Text> / {record.totalQuestions}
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
      render: (_, record) => (
        <Popconfirm
          title="Xác nhận xóa bản ghi lịch sử này?"
          onConfirm={() => handleDeleteRecord(record.historyId)}
          okText="Xóa"
          cancelText="Hủy"
          okButtonProps={{ danger: true }}
        >
          <Button type="text" danger icon={<DeleteOutlined />} />
        </Popconfirm>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: '32px' }}>
        <Title level={2} style={{ margin: 0, fontWeight: 800 }}>
          Lịch sử bài làm & Báo cáo học trình
        </Title>
        <Paragraph type="secondary" style={{ margin: 0, marginTop: '4px' }}>
          Xem lại toàn bộ kết quả luyện tập và thi thử của bạn để đánh giá tiến độ học tập.
        </Paragraph>
      </div>

      {/* History Stats Header */}
      <Row gutter={[24, 24]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={8}>
          <Card style={{ borderRadius: '16px' }}>
            <Statistic 
              title={<span style={{ fontWeight: 600 }}>Điểm số trung bình</span>}
              value={stats.avgScore}
              suffix="%"
              prefix={<BarChartOutlined style={{ color: '#6366f1' }} />}
              valueStyle={{ fontWeight: 800 }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card style={{ borderRadius: '16px' }}>
            <Statistic 
              title={<span style={{ fontWeight: 600 }}>Kết quả cao nhất</span>}
              value={stats.bestScore}
              suffix="%"
              prefix={<TrophyOutlined style={{ color: '#f59e0b' }} />}
              valueStyle={{ fontWeight: 800, color: '#f59e0b' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card style={{ borderRadius: '16px' }}>
            <Statistic 
              title={<span style={{ fontWeight: 600 }}>Số đề đã hoàn thành</span>}
              value={stats.totalCompleted}
              prefix={<FileDoneOutlined style={{ color: '#10b981' }} />}
              valueStyle={{ fontWeight: 800 }}
            />
          </Card>
        </Col>
      </Row>

      {/* Toolbar */}
      <Card style={{ borderRadius: '16px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <Text strong style={{ marginRight: '12px' }}>Lọc theo khoảng thời gian:</Text>
            <RangePicker 
              value={dateRange}
              onChange={handleDateFilterChange}
              placeholder={['Từ ngày', 'Đến ngày']}
              style={{ borderRadius: '8px' }}
            />
          </div>
          <Button 
            disabled={historyData.length === 0}
            onClick={() => {
              setDateRange(null);
              setFilteredData(historyData);
            }}
          >
            Đặt lại bộ lọc
          </Button>
        </div>
      </Card>

      {/* History Grid Table */}
      <Card style={{ borderRadius: '16px' }}>
        <Table 
          dataSource={filteredData}
          columns={columns}
          rowKey="historyId"
          pagination={{ pageSize: 10 }}
          locale={{ emptyText: <Empty description="Chưa có lịch sử làm bài nào được ghi nhận." /> }}
        />
      </Card>
    </div>
  );
};

export default History;
