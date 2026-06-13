import React, { useState, useEffect } from 'react';
import { Card, Button, Typography, Space, Tag, Empty, Input, Row, Col, Select } from 'antd';
import { StarFilled, EyeOutlined, EyeInvisibleOutlined, SearchOutlined } from '@ant-design/icons';
import { getQuestions, getBookmarks, toggleBookmark } from '../utils/storage';

const { Title, Paragraph, Text } = Typography;
const { Option } = Select;

const Bookmarks = () => {
  const [bookmarkedQuestions, setBookmarkedQuestions] = useState([]);
  const [displayQuestions, setDisplayQuestions] = useState([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [categories, setCategories] = useState([]);
  const [showAnswers, setShowAnswers] = useState({}); // questionId -> boolean

  useEffect(() => {
    loadBookmarks();
  }, []);

  const loadBookmarks = () => {
    const questions = getQuestions();
    const bookmarkIds = getBookmarks();
    const bookmarked = questions.filter((q) => bookmarkIds.includes(q.questionId));
    
    setBookmarkedQuestions(bookmarked);
    setDisplayQuestions(bookmarked);

    const cats = [...new Set(bookmarked.map((q) => q.category))].filter(Boolean);
    setCategories(cats);
  };

  useEffect(() => {
    let result = [...bookmarkedQuestions];

    if (searchKeyword.trim()) {
      const keyword = searchKeyword.toLowerCase();
      result = result.filter(
        (q) =>
          q.questionContent.toLowerCase().includes(keyword) ||
          q.answers.some((ans) => ans.toLowerCase().includes(keyword))
      );
    }

    if (filterCategory !== 'all') {
      result = result.filter((q) => q.category === filterCategory);
    }

    setDisplayQuestions(result);
  }, [searchKeyword, filterCategory, bookmarkedQuestions]);

  const handleRemoveBookmark = (qId) => {
    toggleBookmark(qId);
    loadBookmarks(); // reload
  };

  const toggleShowAnswer = (qId) => {
    setShowAnswers((prev) => ({
      ...prev,
      [qId]: !prev[qId],
    }));
  };

  const difficultyColors = {
    Easy: 'green',
    Medium: 'orange',
    Hard: 'red',
  };

  return (
    <div>
      <div style={{ marginBottom: '32px' }}>
        <Title level={2} style={{ margin: 0, fontWeight: 800 }}>
          Danh sách Câu hỏi đã đánh dấu
        </Title>
        <Paragraph type="secondary" style={{ margin: 0, marginTop: '4px' }}>
          Xem lại các câu hỏi khó, câu hỏi quan trọng bạn đã lưu lại trong quá trình luyện tập và thi thử.
        </Paragraph>
      </div>

      <Card style={{ borderRadius: '16px', marginBottom: '24px' }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} md={12}>
            <Input
              placeholder="Tìm kiếm từ khóa câu hỏi..."
              prefix={<SearchOutlined />}
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              allowClear
            />
          </Col>
          <Col xs={24} md={12}>
            <Select
              style={{ width: '100%' }}
              placeholder="Chọn Phân loại"
              value={filterCategory}
              onChange={setFilterCategory}
            >
              <Option value="all">Tất cả Phân loại ({bookmarkedQuestions.length})</Option>
              {categories.map((cat) => (
                <Option key={cat} value={cat}>
                  {cat}
                </Option>
              ))}
            </Select>
          </Col>
        </Row>
      </Card>

      {displayQuestions.length === 0 ? (
        <Card style={{ borderRadius: '16px', padding: '48px', textAlign: 'center' }}>
          <Empty description="Không có câu hỏi đánh dấu nào trùng khớp." />
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {displayQuestions.map((q, idx) => {
            const isRevealed = showAnswers[q.questionId];
            return (
              <Card
                key={q.questionId}
                style={{ borderRadius: '16px' }}
                title={
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <Tag color="blue">{q.category}</Tag>
                    <Tag color={difficultyColors[q.difficulty]}>{q.difficulty}</Tag>
                  </div>
                }
                extra={
                  <Space>
                    <Button
                      type="text"
                      icon={isRevealed ? <EyeInvisibleOutlined /> : <EyeOutlined />}
                      onClick={() => toggleShowAnswer(q.questionId)}
                    >
                      {isRevealed ? 'Ẩn đáp án' : 'Hiện đáp án'}
                    </Button>
                    <Button
                      type="text"
                      danger
                      icon={<StarFilled style={{ color: '#f59e0b' }} />}
                      onClick={() => handleRemoveBookmark(q.questionId)}
                    >
                      Bỏ đánh dấu
                    </Button>
                  </Space>
                }
              >
                <Title level={4} style={{ fontWeight: 600, marginBottom: '20px', lineHeight: '1.6' }}>
                  Câu {idx + 1}: {q.questionContent}
                </Title>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {q.answers.map((ans, oIdx) => {
                    const isCorrect = q.correctAnswer === oIdx;
                    
                    let bg = 'transparent';
                    let border = 'none';
                    let fontWeight = 'normal';
                    let color = 'inherit';

                    if (isRevealed && isCorrect) {
                      bg = 'var(--color-success-bg)';
                      border = '1px solid rgba(16, 185, 129, 0.2)';
                      fontWeight = 'bold';
                      color = 'var(--color-success)';
                    }

                    return (
                      <div key={oIdx} style={{ 
                        padding: '10px 14px', 
                        borderRadius: '8px', 
                        background: bg,
                        border: border,
                        transition: 'all 0.2s'
                      }}>
                        <Text style={{ color }} strong={fontWeight === 'bold'}>
                          {isRevealed && isCorrect ? '✓ ' : ''}
                          {String.fromCharCode(65 + oIdx)}. {ans}
                        </Text>
                      </div>
                    );
                  })}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Bookmarks;
