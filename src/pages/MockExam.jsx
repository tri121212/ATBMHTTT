import React, { useState, useEffect, useRef } from 'react';
import {
  Card,
  Button,
  Typography,
  Radio,
  Space,
  Select,
  Progress,
  Row,
  Col,
  Statistic,
  message,
  Tag,
  Alert,
  Modal,
  Badge,
} from 'antd';
import {
  FormOutlined,
  ClockCircleOutlined,
  ArrowRightOutlined,
  ArrowLeftOutlined,
  UnlockOutlined,
  BookOutlined,
  ReloadOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import { getQuestions, addHistoryRecord } from '../utils/storage';

const { Title, Paragraph, Text } = Typography;
const { Option } = Select;

const MockExam = () => {
  const [questions, setQuestions] = useState([]);
  const [categories, setCategories] = useState([]);

  // Setup State
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [questionCount, setQuestionCount] = useState(30);
  const [timeLimit, setTimeLimit] = useState(30); // in minutes
  const [isSetupActive, setIsSetupActive] = useState(true);

  // Runner State
  const [examQuestions, setExamQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({}); // questionId -> answerIndex
  const [timeLeft, setTimeLeft] = useState(0); // in seconds
  const [submitted, setSubmitted] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    const qs = getQuestions();
    setQuestions(qs);

    const cats = [...new Set(qs.map((q) => q.category))].filter(Boolean);
    setCategories(cats);
  }, []);

  // Timer Effect
  useEffect(() => {
    if (!isSetupActive && !submitted && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            handleAutoSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isSetupActive, submitted, timeLeft]);

  const startExam = () => {
    let pool = [...questions];

    if (selectedCategory !== 'all') {
      pool = pool.filter((q) => q.category === selectedCategory);
    }

    if (pool.length === 0) {
      message.error('Không có câu hỏi nào để tạo đề thi!');
      return;
    }

    // Randomize always for mock exam
    pool.sort(() => Math.random() - 0.5);

    const examQs = pool.slice(0, Math.min(questionCount, pool.length));
    setExamQuestions(examQs);
    setCurrentIndex(0);
    setUserAnswers({});
    setTimeLeft(timeLimit * 60);
    setSubmitted(false);
    setIsSetupActive(false);
  };

  const handleOptionSelect = (optIdx) => {
    if (submitted) return;
    const q = examQuestions[currentIndex];
    setUserAnswers((prev) => ({
      ...prev,
      [q.questionId]: optIdx,
    }));
  };

  const formatTime = (seconds) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  const handleAutoSubmit = () => {
    message.warning('Hết thời gian làm bài! Hệ thống đang tự động nộp bài.');
    submitExam(true);
  };

  const handleManualSubmit = () => {
    const unanswered = examQuestions.length - Object.keys(userAnswers).length;
    
    if (unanswered > 0) {
      Modal.confirm({
        title: 'Xác nhận nộp bài',
        content: `Bạn vẫn còn ${unanswered} câu chưa trả lời. Bạn có chắc chắn muốn nộp bài thi ngay?`,
        okText: 'Nộp bài',
        cancelText: 'Làm tiếp',
        onOk: () => submitExam(false),
      });
    } else {
      Modal.confirm({
        title: 'Nộp bài thi',
        content: 'Bạn đã hoàn thành toàn bộ câu hỏi. Bạn muốn nộp bài thi để xem kết quả chứ?',
        okText: 'Nộp bài',
        cancelText: 'Kiểm tra lại',
        onOk: () => submitExam(false),
      });
    }
  };

  const submitExam = (auto = false) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setSubmitted(true);

    let correctCount = 0;
    examQuestions.forEach((q) => {
      if (userAnswers[q.questionId] === q.correctAnswer) {
        correctCount++;
      }
    });

    const scorePercentage = Math.round((correctCount / examQuestions.length) * 100);

    // Save record to history
    addHistoryRecord({
      examType: 'Mock Exam',
      totalQuestions: examQuestions.length,
      correctAnswers: correctCount,
      score: scorePercentage,
      category: selectedCategory === 'all' ? 'Thi thử tổng hợp' : selectedCategory,
    });

    if (!auto) {
      message.success('Đã nộp bài thi thành công!');
    }
  };

  const resetExam = () => {
    setIsSetupActive(true);
    setExamQuestions([]);
    setSubmitted(false);
  };

  const answeredCount = Object.keys(userAnswers).length;
  const isUrgentTime = timeLeft > 0 && timeLeft <= 120; // less than 2 mins

  return (
    <div>
      {/* 1. SETUP MOCK EXAM SCREEN */}
      {isSetupActive ? (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <Card style={{ borderRadius: '16px' }} title={<span style={{ fontWeight: 700, fontSize: '18px' }}>Chế độ Thi thử học trình</span>}>
            <Paragraph type="secondary" style={{ marginBottom: '24px' }}>
              Bài thi thử mô phỏng các điều kiện thi thật. 
              Các tính năng xem đáp án đúng sẽ bị khóa, và hệ thống sẽ tự động nộp bài khi bộ đếm giờ kết thúc.
            </Paragraph>

            <Space direction="vertical" size="large" style={{ width: '100%' }}>
              <div>
                <Text strong style={{ display: 'block', marginBottom: '8px' }}>Nội dung thi thử:</Text>
                <Select
                  style={{ width: '100%' }}
                  value={selectedCategory}
                  onChange={setSelectedCategory}
                  size="large"
                >
                  <Option value="all">Thi tổng hợp tất cả các chương</Option>
                  {categories.map((cat) => (
                    <Option key={cat} value={cat}>
                      {cat}
                    </Option>
                  ))}
                </Select>
              </div>

              <Row gutter={24}>
                <Col span={12}>
                  <Text strong style={{ display: 'block', marginBottom: '8px' }}>Số lượng câu hỏi:</Text>
                  <Select
                    style={{ width: '100%' }}
                    value={questionCount}
                    onChange={setQuestionCount}
                    size="large"
                  >
                    <Option value={15}>15 câu hỏi</Option>
                    <Option value={20}>20 câu hỏi</Option>
                    <Option value={30}>30 câu hỏi</Option>
                    <Option value={40}>40 câu hỏi</Option>
                    <Option value={50}>50 câu hỏi</Option>
                  </Select>
                </Col>
                <Col span={12}>
                  <Text strong style={{ display: 'block', marginBottom: '8px' }}>Thời gian làm bài:</Text>
                  <Select
                    style={{ width: '100%' }}
                    value={timeLimit}
                    onChange={setTimeLimit}
                    size="large"
                  >
                    <Option value={15}>15 phút</Option>
                    <Option value={20}>20 phút</Option>
                    <Option value={30}>30 phút</Option>
                    <Option value={45}>45 phút</Option>
                    <Option value={60}>60 phút</Option>
                  </Select>
                </Col>
              </Row>

              <Button
                type="primary"
                size="large"
                block
                icon={<FormOutlined />}
                onClick={startExam}
                disabled={questions.length === 0}
                style={{ marginTop: '16px' }}
              >
                Bắt đầu thi thử
              </Button>
            </Space>
          </Card>
        </div>
      ) : !submitted ? (
        /* 2. ACTIVE MOCK EXAM RUNNER */
        <Row gutter={[24, 24]}>
          {/* Main Question Card Area */}
          <Col xs={24} lg={17}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <Text strong style={{ fontSize: '16px' }}>
                Đề thi thử: {selectedCategory === 'all' ? 'Tổng hợp' : selectedCategory}
              </Text>
              <div className={`timer-box ${isUrgentTime ? 'timer-urgent' : ''}`}>
                <ClockCircleOutlined />
                <span>{formatTime(timeLeft)}</span>
              </div>
            </div>

            <Card
              style={{ borderRadius: '16px' }}
              title={
                <Text type="secondary">
                  Câu hỏi {currentIndex + 1} / {examQuestions.length}
                </Text>
              }
            >
              <Title level={4} style={{ fontWeight: 600, marginBottom: '24px', lineHeight: '1.6' }}>
                {examQuestions[currentIndex].questionContent}
              </Title>

              {/* Options are styled standard blue selection ONLY, correctness locked */}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {examQuestions[currentIndex].answers.map((ans, idx) => {
                  const isSelected = userAnswers[examQuestions[currentIndex].questionId] === idx;
                  let optionClass = 'question-option-card';
                  if (isSelected) optionClass += ' selected';

                  return (
                    <div
                      key={idx}
                      className={optionClass}
                      onClick={() => handleOptionSelect(idx)}
                    >
                      <div className="option-badge">{String.fromCharCode(65 + idx)}</div>
                      <span>{ans}</span>
                    </div>
                  );
                })}
              </div>

              {/* Navigation */}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '32px' }}>
                <Button
                  size="large"
                  icon={<ArrowLeftOutlined />}
                  onClick={() => currentIndex > 0 && setCurrentIndex(currentIndex - 1)}
                  disabled={currentIndex === 0}
                >
                  Câu trước
                </Button>
                {currentIndex < examQuestions.length - 1 ? (
                  <Button
                    size="large"
                    type="primary"
                    icon={<ArrowRightOutlined />}
                    onClick={() => setCurrentIndex(currentIndex + 1)}
                  >
                    Câu sau
                  </Button>
                ) : (
                  <Button
                    size="large"
                    type="primary"
                    onClick={handleManualSubmit}
                  >
                    Nộp bài thi
                  </Button>
                )}
              </div>
            </Card>
          </Col>

          {/* Sidebar Question Navigation Grid */}
          <Col xs={24} lg={7}>
            <Card title={<span style={{ fontWeight: 700 }}>Bảng tiến độ câu hỏi</span>} style={{ borderRadius: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '10px', marginBottom: '24px' }}>
                {examQuestions.map((q, idx) => {
                  const isAnswered = userAnswers[q.questionId] !== undefined;
                  const isActive = currentIndex === idx;

                  let btnType = 'default';
                  let style = { borderRadius: '6px', fontWeight: 600 };
                  if (isActive) {
                    btnType = 'primary';
                  } else if (isAnswered) {
                    style.background = '#e0e7ff';
                    style.color = '#4f46e5';
                    style.borderColor = '#c7d2fe';
                  }

                  return (
                    <Button
                      key={idx}
                      type={btnType}
                      style={style}
                      onClick={() => setCurrentIndex(idx)}
                    >
                      {idx + 1}
                    </Button>
                  );
                })}
              </div>

              <Space direction="vertical" style={{ width: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Badge color="#4f46e5" />
                  <Text type="secondary">Đang làm</Text>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Badge color="#c7d2fe" />
                  <Text type="secondary">Đã lưu nháp</Text>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Badge status="default" />
                  <Text type="secondary">Chưa trả lời</Text>
                </div>
              </Space>

              <Button
                type="primary"
                danger
                block
                size="large"
                style={{ marginTop: '24px' }}
                onClick={handleManualSubmit}
              >
                Nộp bài ngay
              </Button>
            </Card>
          </Col>
        </Row>
      ) : (
        /* 3. MOCK EXAM RESULTS & REVIEW SHEET */
        <Card style={{ borderRadius: '16px', padding: '24px' }}>
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <Title level={2}>Kết quả thi thử</Title>
            <Paragraph type="secondary">
              Bài thi thử của bạn đã hoàn thành. Điểm số của bạn đã được ghi nhận vào học trình.
            </Paragraph>

            <Row gutter={24} justify="center" style={{ marginTop: '24px', marginBottom: '24px' }}>
              <Col xs={12} sm={8}>
                <Statistic title="Tổng số câu thi" value={examQuestions.length} prefix={<FileTextOutlined />} />
              </Col>
              <Col xs={12} sm={8}>
                <Statistic
                  title="Kết quả trả lời đúng"
                  value={`${
                    examQuestions.filter((q) => userAnswers[q.questionId] === q.correctAnswer).length
                  } / ${examQuestions.length}`}
                  valueStyle={{ color: '#10b981' }}
                />
              </Col>
              <Col xs={12} sm={8}>
                <Statistic
                  title="Điểm số đạt"
                  value={`${Math.round(
                    (examQuestions.filter((q) => userAnswers[q.questionId] === q.correctAnswer).length /
                      examQuestions.length) *
                      100
                  )}%`}
                  valueStyle={{ color: '#4f46e5', fontWeight: 800 }}
                />
              </Col>
            </Row>

            <Alert
              message={
                <Text strong style={{ fontSize: '15px' }}>
                  Kết luận:{' '}
                  {(() => {
                    const score = Math.round(
                      (examQuestions.filter((q) => userAnswers[q.questionId] === q.correctAnswer).length /
                        examQuestions.length) *
                        100
                    );
                    if (score >= 80) return 'Chúc mừng! Bạn đã ĐẠT học trình với kết quả xuất sắc.';
                    if (score >= 50) return 'Bạn đã ĐẠT học trình. Hãy cải thiện thêm điểm số.';
                    return 'Không đạt! Bạn cần ôn lại bài kỹ hơn và thi thử lại.';
                  })()}
                </Text>
              }
              type={
                Math.round(
                  (examQuestions.filter((q) => userAnswers[q.questionId] === q.correctAnswer).length /
                    examQuestions.length) *
                    100
                ) >= 50
                  ? 'success'
                  : 'error'
              }
              showIcon
              style={{ borderRadius: '12px', margin: '0 auto', maxWidth: '600px' }}
            />
          </div>

          {/* Detailed Question Review Sheet */}
          <div style={{ marginTop: '48px' }}>
            <Title level={4} style={{ marginBottom: '20px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
              Chi tiết đề thi và bài làm của bạn
            </Title>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {examQuestions.map((q, idx) => {
                const selected = userAnswers[q.questionId];
                const isCorrect = selected === q.correctAnswer;
                return (
                  <Card
                    key={q.questionId}
                    size="small"
                    style={{
                      borderLeft: `4px solid ${isCorrect ? 'var(--color-success)' : 'var(--color-danger)'}`,
                      borderRadius: '12px',
                    }}
                  >
                    <Paragraph strong style={{ fontSize: '15px', marginBottom: '16px' }}>
                      Câu {idx + 1}: {q.questionContent}
                    </Paragraph>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {q.answers.map((ans, oIdx) => {
                        const isSelectedOption = selected === oIdx;
                        const isCorrectOption = q.correctAnswer === oIdx;

                        let style = { padding: '8px 12px', borderRadius: '6px' };
                        let textType = 'default';
                        let prefixSymbol = '';

                        if (isCorrectOption) {
                          style.background = 'var(--color-success-bg)';
                          style.border = '1px solid rgba(16, 185, 129, 0.2)';
                          textType = 'success';
                          prefixSymbol = '✓ ';
                        } else if (isSelectedOption && !isCorrectOption) {
                          style.background = 'var(--color-danger-bg)';
                          style.border = '1px solid rgba(239, 68, 68, 0.2)';
                          textType = 'danger';
                          prefixSymbol = '✗ ';
                        }

                        return (
                          <div key={oIdx} style={style}>
                            <Text type={textType === 'default' ? undefined : textType} strong={isCorrectOption || isSelectedOption}>
                              {prefixSymbol}{String.fromCharCode(65 + oIdx)}. {ans}
                            </Text>
                          </div>
                        );
                      })}
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '40px' }}>
            <Button
              type="primary"
              size="large"
              icon={<ReloadOutlined />}
              onClick={resetExam}
            >
              Thi thử lần khác
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};

export default MockExam;
