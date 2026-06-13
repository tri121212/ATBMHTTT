import React from 'react';
import { Card, Typography, Row, Col, Empty } from 'antd';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from 'recharts';

const { Title } = Typography;

export const TrendChart = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <Empty description="Chưa có dữ liệu. Hãy thực hiện luyện tập hoặc thi thử để bắt đầu vẽ biểu đồ." />
    );
  }

  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
          <YAxis stroke="#94a3b8" domain={[0, 100]} fontSize={11} />
          <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #cbd5e1' }} />
          <Legend />
          <Line
            name="Điểm số (%)"
            type="monotone"
            dataKey="score"
            stroke="#6366f1"
            strokeWidth={3}
            activeDot={{ r: 8 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export const AccuracyChart = ({ data }) => {
  const allZero = data.every(d => d.value === 0);
  if (allZero) {
    return <Empty description="Chưa có lịch sử làm bài để tính tỷ lệ." />;
  }

  return (
    <div style={{ width: '100%', height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={5}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #cbd5e1' }} />
          <Legend verticalAlign="bottom" height={36} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export const CategoryChart = ({ data }) => {
  if (!data || data.length === 0) {
    return <Empty description="Chưa có dữ liệu ôn tập theo phân loại." />;
  }

  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
          <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
          <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #cbd5e1' }} />
          <Bar name="Số câu hoàn thành" dataKey="Số câu hoàn thành" fill="#818cf8" radius={[4, 4, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#6366f1' : '#3b82f6'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

const DashboardCharts = ({ trendData, accuracyData, categoryData }) => {
  return (
    <Row gutter={[24, 24]}>
      <Col xs={24} xl={16}>
        <Card title={<span style={{ fontWeight: 700 }}>Tiến trình Điểm số (10 bài gần nhất)</span>}>
          <TrendChart data={trendData} />
        </Card>
      </Col>
      <Col xs={24} xl={8}>
        <Card title={<span style={{ fontWeight: 700 }}>Tỷ lệ Đúng / Sai</span>}>
          <AccuracyChart data={accuracyData} />
        </Card>
      </Col>
      <Col xs={24}>
        <Card title={<span style={{ fontWeight: 700 }}>Số câu đã ôn theo Phân loại</span>}>
          <CategoryChart data={categoryData} />
        </Card>
      </Col>
    </Row>
  );
};

export default DashboardCharts;
