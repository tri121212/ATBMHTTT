import React, { useState, useEffect } from 'react';
import {
  Card,
  Button,
  Typography,
  Radio,
  Space,
  Switch,
  Select,
  Progress,
  Row,
  Col,
  Statistic,
  message,
  Checkbox,
  Tag,
  Alert,
} from 'antd';
import {
  ThunderboltOutlined,
  ArrowRightOutlined,
  ArrowLeftOutlined,
  CheckOutlined,
  CloseOutlined,
  StarOutlined,
  StarFilled,
  ReloadOutlined,
  FileDoneOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons';
import { getQuestions, toggleBookmark, isBookmarked, addHistoryRecord } from '../utils/storage';

const { Title, Paragraph, Text } = Typography;
const { Option } = Select;

const Practice = () => {
  const [questions, setQuestions] = useState([]);
  const [categories, setCategories] = useState([]);
  
  // Practice Setup State
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [questionCount, setQuestionCount] = useState(10);
  const [randomize, setRandomize] = useState(true);
  const [showAnswerImmediately, setShowAnswerImmediately] = useState(true);
  const [isSetupActive, setIsSetupActive] = useState(true);

  // Practice Running State
  const [practiceQuestions, setPracticeQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({}); // questionId -> answerIndex
  const [submitted, setSubmitted] = useState(false);
  const [bookmarkedStates, setBookmarkedStates] = useState({});

  useEffect(() => {
    const qs = getQuestions();
    setQuestions(qs);

    const cats = [...new Set(qs.map((q) => q.category))].filter(Boolean);
    setCategories(cats);
  }, []);

  // Initialize practice session
  const startPractice = () => {
    let pool = [...questions];

    if (selectedCategory !== 'all') {
      pool = pool.filter((q) => q.category === selectedCategory);
    }

    if (pool.length === 0) {
      message.error('Không tìm thấy câu hỏi nào trong phân loại này!');
      return;
    }

    // Shuffle if selected
    if (randomize) {
      pool.sort(() => Math.random() - 0.5);
    }

    // Slice to selected count
    const selectedQs = pool.slice(0, Math.min(questionCount, pool.length));
    setPracticeQuestions(selectedQs);
    setCurrentIndex(0);
    setUserAnswers({});
    setSubmitted(false);
    setIsSetupActive(false);

    // Initial bookmark states
    const marks = {};
    selectedQs.forEach((q) => {
      marks[q.questionId] = isBookmarked(q.questionId);
    });
    setBookmarkedStates(marks);
  };

  // Toggle bookmark on question
  const handleBookmarkToggle = (qId) => {
    const newState = toggleBookmark(qId);
    setBookmarkedStates((prev) => ({
      ...prev,
      [qId]: newState,
    }));
    if (newState) {
      message.success('Đã lưu câu hỏi vào danh mục đánh dấu.');
    } else {
      message.info('Đã xóa câu hỏi khỏi danh mục đánh dấu.');
    }
  };

  // Option selection
  const handleOptionSelect = (optIdx) => {
    if (submitted) return; // Prevent change after submit

    const q = practiceQuestions[currentIndex];
    // If show immediately is toggled and we already answered this question,
    // don't allow changing the answer (locks choices)
    if (showAnswerImmediately && userAnswers[q.questionId] !== undefined) {
      return;
    }

    setUserAnswers((prev) => ({
      ...prev,
      [q.questionId]: optIdx,
    }));
  };

  const handleNext = () => {
    if (currentIndex < practiceQuestions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  // Submit Practice Results
  const handleSubmitPractice = () => {
    setSubmitted(true);

    // Calculate score
    let correctCount = 0;
    practiceQuestions.forEach((q) => {
      if (userAnswers[q.questionId] === q.correctAnswer) {
        correctCount++;
      }
    });

    const scorePercentage = Math.round((correctCount / practiceQuestions.length) * 100);

    // Record in History logs
    addHistoryRecord({
      examType: 'Practice',
      totalQuestions: practiceQuestions.length,
      correctAnswers: correctCount,
      score: scorePercentage,
      category: selectedCategory === 'all' ? 'Luyện tập tổng hợp' : selectedCategory,
    });
  };

  // Setup again
  const resetPractice = () => {
    setIsSetupActive(true);
    setPracticeQuestions([]);
    setSubmitted(false);
  };

  const currentQuestion = practiceQuestions[currentIndex];
  const answeredCount = Object.keys(userAnswers).length;

  return (
    <div className="quiz-container">
      {/* 1. SETUP SESSION SCREEN */}
      {isSetupActive ? (
        <Card style={{ borderRadius: '16px' }} title={<span style={{ fontWeight: 700, fontSize: '18px' }}>Cấu hình Luyện tập Tự do</span>}>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <div>
              <Text strong style={{ display: 'block', marginBottom: '8px' }}>Chọn chương học / Phân loại ôn tập:</Text>
              <Select
                style={{ width: '100%' }}
                value={selectedCategory}
                onChange={setSelectedCategory}
                size="large"
              >
                <Option value="all">Tất cả các chương (Tổng hợp {questions.length} câu)</Option>
                {categories.map((cat) => (
                  <Option key={cat} value={cat}>
                    {cat}
                  </Option>
                ))}
              </Select>
            </div>

            <div>
              <Text strong style={{ display: 'block', marginBottom: '8px' }}>Số lượng câu hỏi luyện tập:</Text>
              <Radio.Group
                value={questionCount}
                onChange={(e) => setQuestionCount(e.target.value)}
                size="large"
                buttonStyle="solid"
              >
                <Radio.Button value={5}>5 câu</Radio.Button>
                <Radio.Button value={10}>10 câu</Radio.Button>
                <Radio.Button value={20}>20 câu</Radio.Button>
                <Radio.Button value={30}>30 câu</Radio.Button>
                <Radio.Button value={50}>50 câu</Radio.Button>
              </Radio.Group>
            </div>

            <Row gutter={24}>
              <Col span={12}>
                <Card size="small" style={{ background: '#f8fafc', borderRadius: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <Text strong style={{ display: 'block' }}>Ngẫu nhiên câu hỏi</Text>
                      <Text type="secondary" style={{ fontSize: '12px' }}>Xáo trộn thứ tự câu hỏi đề thi</Text>
                    </div>
                    <Switch checked={randomize} onChange={setRandomize} />
                  </div>
                </Card>
              </Col>
              <Col span={12}>
                <Card size="small" style={{ background: '#f8fafc', borderRadius: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <Text strong style={{ display: 'block' }}>Hiển thị đáp án ngay</Text>
                      <Text type="secondary" style={{ fontSize: '12px' }}>Biết kết quả Đúng/Sai ngay sau khi chọn</Text>
                    </div>
                    <Switch checked={showAnswerImmediately} onChange={setShowAnswerImmediately} />
                  </div>
                </Card>
              </Col>
            </Row>

            <Button
              type="primary"
              size="large"
              block
              icon={<ThunderboltOutlined />}
              onClick={startPractice}
              disabled={questions.length === 0}
            >
              Bắt đầu Luyện tập
            </Button>
          </Space>
        </Card>
      ) : !submitted ? (
        /* 2. ACTIVE PRACTICE RUNNER */
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <Button onClick={resetPractice} icon={<ArrowLeftOutlined />}>
              Thoát cấu hình
            </Button>
            <Progress
              percent={Math.round((answeredCount / practiceQuestions.length) * 100)}
              style={{ width: '40%', margin: 0 }}
              format={() => `${answeredCount}/${practiceQuestions.length} câu`}
            />
            <Button
              type="primary"
              disabled={answeredCount < practiceQuestions.length}
              onClick={handleSubmitPractice}
            >
              Nộp bài luyện tập
            </Button>
          </div>

          <Card
            style={{ borderRadius: '16px' }}
            title={
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <Text type="secondary">
                  Câu hỏi {currentIndex + 1} / {practiceQuestions.length}
                </Text>
                <Tag color="blue">{currentQuestion.category}</Tag>
              </div>
            }
            extra={
              <Button
                type="text"
                icon={bookmarkedStates[currentQuestion.questionId] ? <StarFilled style={{ color: '#f59e0b' }} /> : <StarOutlined />}
                onClick={() => handleBookmarkToggle(currentQuestion.questionId)}
              >
                Đánh dấu
              </Button>
            }
          >
            {/* Question Text */}
            <Title level={4} style={{ fontWeight: 600, marginBottom: '24px', lineHeight: '1.6' }}>
              {currentQuestion.questionContent}
            </Title>

            {/* Answer Choices List */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {currentQuestion.answers.map((ans, idx) => {
                const isSelected = userAnswers[currentQuestion.questionId] === idx;
                const showFeedback = showAnswerImmediately && userAnswers[currentQuestion.questionId] !== undefined;
                const isCorrectOption = currentQuestion.correctAnswer === idx;

                let optionClass = 'question-option-card';
                if (isSelected) optionClass += ' selected';

                if (showFeedback) {
                  if (isCorrectOption) optionClass += ' correct';
                  else if (isSelected) optionClass += ' incorrect';
                }

                return (
                  <div
                    key={idx}
                    className={optionClass}
                    onClick={() => handleOptionSelect(idx)}
                  >
                    <div className="option-badge">
                      {showFeedback && isCorrectOption ? (
                        <CheckOutlined />
                      ) : showFeedback && isSelected && !isCorrectOption ? (
                        <CloseOutlined />
                      ) : (
                        String.fromCharCode(65 + idx)
                      )}
                    </div>
                    <span>{ans}</span>
                  </div>
                );
              })}
            </div>

            {/* Navigation buttons */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '32px' }}>
              <Button
                size="large"
                icon={<ArrowLeftOutlined />}
                onClick={handlePrev}
                disabled={currentIndex === 0}
              >
                Câu trước
              </Button>
              {currentIndex < practiceQuestions.length - 1 ? (
                <Button
                  size="large"
                  type="primary"
                  icon={<ArrowRightOutlined />}
                  onClick={handleNext}
                >
                  Câu sau
                </Button>
              ) : (
                <Button
                  size="large"
                  type="primary"
                  onClick={handleSubmitPractice}
                  disabled={answeredCount < practiceQuestions.length}
                >
                  Hoàn thành & Nộp bài
                </Button>
              )}
            </div>
          </Card>
        </div>
      ) : (
        /* 3. PRACTICE SESSION RESULTS */
        <Card style={{ borderRadius: '16px', textAlign: 'center', padding: '24px' }}>
          <Title level={2}>Kết quả luyện tập</Title>
          <Paragraph type="secondary" style={{ marginBottom: '32px' }}>
            Cảm ơn bạn đã hoàn thành bài luyện tập tự do! Dưới đây là phân tích kết quả của bạn.
          </Paragraph>

          <Row gutter={24} justify="center" style={{ marginBottom: '32px' }}>
            <Col xs={12} sm={8}>
              <Statistic title="Tổng số câu" value={practiceQuestions.length} prefix={<FileDoneOutlined />} />
            </Col>
            <Col xs={12} sm={8}>
              <Statistic
                title="Đúng / Sai"
                value={`${
                  practiceQuestions.filter((q) => userAnswers[q.questionId] === q.correctAnswer).length
                } / ${
                  practiceQuestions.filter((q) => userAnswers[q.questionId] !== q.correctAnswer).length
                }`}
                valueStyle={{ color: '#10b981' }}
              />
            </Col>
            <Col xs={12} sm={8}>
              <Statistic
                title="Điểm số đạt"
                value={`${Math.round(
                  (practiceQuestions.filter((q) => userAnswers[q.questionId] === q.correctAnswer).length /
                    practiceQuestions.length) *
                    100
                )}%`}
                valueStyle={{ color: '#6366f1', fontWeight: 800 }}
              />
            </Col>
          </Row>

          <Alert
            message={
              <Text strong style={{ fontSize: '15px' }}>
                Đánh giá chung:{' '}
                {(() => {
                  const correctRatio =
                    practiceQuestions.filter((q) => userAnswers[q.questionId] === q.correctAnswer).length /
                    practiceQuestions.length;
                  if (correctRatio >= 0.8) return 'Xuất sắc! Hãy giữ vững phong độ.';
                  if (correctRatio >= 0.5) return 'Khá tốt! Tiếp tục rèn luyện để đạt điểm cao hơn.';
                  return 'Cần cố gắng thêm! Hãy xem lại các câu trả lời sai bên dưới.';
                })()}
              </Text>
            }
            type="info"
            showIcon
            style={{ borderRadius: '12px', margin: '0 auto', maxWidth: '600px', marginBottom: '32px', textAlign: 'left' }}
          />

          {/* Detailed Incorrect Question Review */}
          {practiceQuestions.some((q) => userAnswers[q.questionId] !== q.correctAnswer) && (
            <div style={{ textAlign: 'left', marginTop: '48px' }}>
              <Title level={4} style={{ marginBottom: '16px' }}>
                Danh sách câu trả lời sai cần ôn lại
              </Title>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {practiceQuestions
                  .filter((q) => userAnswers[q.questionId] !== q.correctAnswer)
                  .map((q, idx) => (
                    <Card
                      key={q.questionId}
                      size="small"
                      style={{ borderLeft: '4px solid var(--color-danger)', borderRadius: '12px' }}
                    >
                      <Paragraph strong style={{ fontSize: '15px', marginBottom: '12px' }}>
                        Sai ở câu: {q.questionContent}
                      </Paragraph>
                      <Space direction="vertical" style={{ width: '100%' }}>
                        <div>
                          <Text type="danger" strong>Đáp án bạn chọn: </Text>
                          <Text>
                            {userAnswers[q.questionId] !== undefined
                              ? `${String.fromCharCode(65 + userAnswers[q.questionId])}. ${
                                  q.answers[userAnswers[q.questionId]]
                                }`
                              : 'Chưa trả lời'}
                          </Text>
                        </div>
                        <div>
                          <Text type="success" strong>Đáp án chính xác: </Text>
                          <Text strong style={{ color: 'var(--color-success)' }}>
                            {String.fromCharCode(65 + q.correctAnswer)}. {q.answers[q.correctAnswer]}
                          </Text>
                        </div>
                      </Space>
                    </Card>
                  ))}
              </div>
            </div>
          )}

          <Button
            type="primary"
            size="large"
            icon={<ReloadOutlined />}
            onClick={resetPractice}
            style={{ marginTop: '32px' }}
          >
            Làm bài luyện tập khác
          </Button>
        </Card>
      )}
    </div>
  );
};

export default Practice;
