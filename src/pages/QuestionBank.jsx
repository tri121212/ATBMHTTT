import React, { useState, useEffect } from 'react';
import {
  Tabs,
  Card,
  Table,
  Button,
  Input,
  Select,
  Tag,
  Space,
  Modal,
  Form,
  Radio,
  Upload,
  message,
  Typography,
  Tooltip,
  Popconfirm,
  Badge,
  Row,
  Col,
} from 'antd';
import {
  SearchOutlined,
  PlusOutlined,
  UploadOutlined,
  EditOutlined,
  DeleteOutlined,
  WarningOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import { getQuestions, saveQuestions, addQuestion, updateQuestion, deleteQuestion } from '../utils/storage';
import { parseDocxFile } from '../utils/docxParser';

const { Title, Paragraph, Text } = Typography;
const { Option } = Select;

const QuestionBank = () => {
  const [activeTab, setActiveTab] = useState('1');
  const [questions, setQuestions] = useState([]);
  const [filteredQuestions, setFilteredQuestions] = useState([]);
  
  // Search & Filter state
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterDifficulty, setFilterDifficulty] = useState('all');
  
  // Categories list
  const [categories, setCategories] = useState([]);

  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [editForm] = Form.useForm();

  // DOCX Import State
  const [importingQuestions, setImportingQuestions] = useState([]);
  const [importedFile, setImportedFile] = useState(null);
  const [importCategory, setImportCategory] = useState('Chương ôn tập mới');

  // Load questions on mount
  useEffect(() => {
    loadQuestions();
  }, []);

  const loadQuestions = () => {
    const data = getQuestions();
    setQuestions(data);
    setFilteredQuestions(data);
    
    // Extract unique categories
    const cats = [...new Set(data.map(q => q.category))].filter(Boolean);
    setCategories(cats);
  };

  // Trigger search and filters
  useEffect(() => {
    let result = [...questions];

    if (searchKeyword.trim()) {
      const keyword = searchKeyword.toLowerCase();
      result = result.filter(
        q =>
          q.questionContent.toLowerCase().includes(keyword) ||
          q.answers.some(ans => ans.toLowerCase().includes(keyword))
      );
    }

    if (filterCategory !== 'all') {
      result = result.filter(q => q.category === filterCategory);
    }

    if (filterDifficulty !== 'all') {
      result = result.filter(q => q.difficulty === filterDifficulty);
    }

    setFilteredQuestions(result);
  }, [searchKeyword, filterCategory, filterDifficulty, questions]);

  // Edit action
  const handleEditClick = (record) => {
    setEditingQuestion(record);
    setIsEditModalOpen(true);
    editForm.setFieldsValue({
      questionContent: record.questionContent,
      answers: record.answers,
      correctAnswer: record.correctAnswer,
      category: record.category,
      difficulty: record.difficulty,
    });
  };

  const handleEditSave = async () => {
    try {
      const values = await editForm.validateFields();
      if (editingQuestion?.questionId) {
        // Edit mode
        const success = updateQuestion({
          questionId: editingQuestion.questionId,
          ...values,
        });
        if (success) {
          message.success('Đã cập nhật câu hỏi thành công!');
          setIsEditModalOpen(false);
          setEditingQuestion(null);
          loadQuestions();
        } else {
          message.error('Cập nhật thất bại.');
        }
      } else {
        // Add mode
        const newQ = addQuestion(values);
        if (newQ) {
          message.success('Đã thêm câu hỏi mới thành công!');
          setIsEditModalOpen(false);
          setEditingQuestion(null);
          loadQuestions();
        } else {
          message.error('Thêm câu hỏi thất bại.');
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Delete action
  const handleDeleteConfirm = (questionId) => {
    deleteQuestion(questionId);
    message.success('Đã xóa câu hỏi khỏi ngân hàng.');
    loadQuestions();
  };

  // File parsing handler
  const handleDocxUpload = (file) => {
    // Basic format validation
    const isDocx = file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
                   file.name.endsWith('.docx');
    if (!isDocx) {
      message.error('Vui lòng chỉ tải lên tệp tin định dạng DOCX!');
      return false;
    }

    setImportedFile(file);
    
    // Parse the file using our custom parser
    parseDocxFile(file, importCategory)
      .then(({ questions: parsedQuestions, warnings }) => {
        setImportingQuestions(parsedQuestions);
        message.success(`Đã giải mã thành công ${parsedQuestions.length} câu hỏi! Vui lòng duyệt trước bên dưới.`);
        if (warnings && warnings.length > 0) {
          console.warn('Docx Parse Warnings:', warnings);
        }
      })
      .catch((err) => {
        console.error(err);
        message.error('Gặp lỗi khi giải mã tệp tin DOCX. Hãy kiểm tra định dạng.');
      });

    return false; // Prevent automatic upload
  };

  // Modify correct answer in Import Preview
  const handlePreviewCorrectAnswerChange = (index, answerIdx) => {
    const updated = [...importingQuestions];
    updated[index].correctAnswer = answerIdx;
    setImportingQuestions(updated);
  };

  // Confirm and Save parsed questions
  const saveImportedQuestions = () => {
    if (importingQuestions.length === 0) return;

    // Check if any question has no correct answer selected
    const missingCount = importingQuestions.filter(q => q.correctAnswer === -1).length;
    if (missingCount > 0) {
      message.warning(`Vẫn còn ${missingCount} câu hỏi chưa có đáp án đúng. Vui lòng chọn đáp án trước khi lưu!`);
      return;
    }

    const currentQuestions = getQuestions();
    // Prepend new questions
    const merged = [...importingQuestions, ...currentQuestions];
    saveQuestions(merged);

    message.success(`Đã lưu thành công ${importingQuestions.length} câu hỏi vào Ngân hàng!`);
    setImportingQuestions([]);
    setImportedFile(null);
    setActiveTab('1'); // Go back to List tab
    loadQuestions();
  };

  const difficultyColors = {
    Easy: 'green',
    Medium: 'orange',
    Hard: 'red',
  };

  const columns = [
    {
      title: 'Câu hỏi',
      dataIndex: 'questionContent',
      key: 'questionContent',
      width: '40%',
      render: (text, record) => (
        <div>
          <Text strong>{text}</Text>
          <div style={{ marginTop: '8px' }}>
            <Tag color="blue">{record.category}</Tag>
            <Tag color={difficultyColors[record.difficulty]}>{record.difficulty}</Tag>
          </div>
        </div>
      ),
    },
    {
      title: 'Các đáp án lựa chọn',
      dataIndex: 'answers',
      key: 'answers',
      width: '40%',
      render: (answers, record) => {
        if (!Array.isArray(answers)) return null;
        return (
          <Space direction="vertical" size={2} style={{ width: '100%' }}>
            {answers.map((ans, idx) => {
              const isCorrect = record.correctAnswer === idx;
              return (
                <div key={idx} style={{ 
                  padding: '4px 8px', 
                  borderRadius: '4px',
                  background: isCorrect ? 'var(--color-success-bg)' : 'transparent',
                  border: isCorrect ? '1px solid rgba(16, 185, 129, 0.2)' : 'none',
                }}>
                  <Text style={{ color: isCorrect ? 'var(--color-success)' : 'inherit' }} strong={isCorrect}>
                    {String.fromCharCode(65 + idx)}. {ans}
                  </Text>
                </div>
              );
            })}
          </Space>
        );
      },
    },
    {
      title: 'Thao tác',
      key: 'action',
      width: '20%',
      render: (_, record) => (
        <Space size="middle">
          <Button icon={<EditOutlined />} onClick={() => handleEditClick(record)}>
            Sửa
          </Button>
          <Popconfirm
            title="Bạn có chắc muốn xóa câu hỏi này?"
            onConfirm={() => handleDeleteConfirm(record.questionId)}
            okText="Xóa"
            cancelText="Hủy"
            okButtonProps={{ danger: true }}
          >
            <Button danger icon={<DeleteOutlined />}>
              Xóa
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const tabItems = [
    {
      key: '1',
      label: <span style={{ fontWeight: 600 }}>Ngân hàng câu hỏi hiện tại</span>,
      children: (
        <>
          {/* Filters and Search toolbar */}
          <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
            <Col xs={24} md={10}>
              <Input
                placeholder="Tìm kiếm từ khóa câu hỏi hoặc đáp án..."
                prefix={<SearchOutlined />}
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                allowClear
              />
            </Col>
            <Col xs={12} md={6}>
              <Select
                style={{ width: '100%' }}
                placeholder="Chọn Phân loại"
                value={filterCategory}
                onChange={setFilterCategory}
              >
                <Option value="all">Tất cả Phân loại</Option>
                {categories.map(cat => (
                  <Option key={cat} value={cat}>{cat}</Option>
                ))}
              </Select>
            </Col>
            <Col xs={12} md={6}>
              <Select
                style={{ width: '100%' }}
                placeholder="Độ khó"
                value={filterDifficulty}
                onChange={setFilterDifficulty}
              >
                <Option value="all">Tất cả Độ khó</Option>
                <Option value="Easy">Dễ</Option>
                <Option value="Medium">Trung bình</Option>
                <Option value="Hard">Khó</Option>
              </Select>
            </Col>
            <Col xs={24} md={2} style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button type="primary" icon={<PlusOutlined />} onClick={() => {
                setEditingQuestion({ questionId: null });
                setIsEditModalOpen(true);
                editForm.resetFields();
              }}>
                Thêm
              </Button>
            </Col>
          </Row>

          <Table
            dataSource={filteredQuestions}
            columns={columns}
            rowKey="questionId"
            pagination={{ pageSize: 10, showSizeChanger: true }}
            locale={{ emptyText: 'Không tìm thấy câu hỏi nào.' }}
          />
        </>
      )
    },
    {
      key: '2',
      label: <span style={{ fontWeight: 600 }}>Công cụ nhập DOCX</span>,
      children: (
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '16px 0' }}>
          <Title level={4}>Tải lên ngân hàng câu hỏi từ tệp tin Word</Title>
          <Paragraph type="secondary">
            Hệ thống hỗ trợ tự động bóc tách các câu hỏi và đáp án từ tệp tin .docx. 
            Đáp án được tô đậm (bold) trong văn bản Word sẽ được tự động nhận diện là đáp án chính xác.
          </Paragraph>

          <Form layout="vertical" style={{ marginTop: '24px' }}>
            <Form.Item label={<span style={{ fontWeight: 600 }}>Tên chương học / Phân loại nhập liệu</span>} required>
              <Input
                value={importCategory}
                onChange={(e) => setImportCategory(e.target.value)}
                placeholder="Ví dụ: Chương 1: An toàn thông tin căn bản"
              />
            </Form.Item>

            <Form.Item label={<span style={{ fontWeight: 600 }}>Tệp tin đề thi (.docx)</span>}>
              <Upload.Dragger
                name="file"
                multiple={false}
                beforeUpload={handleDocxUpload}
                showUploadList={false}
                style={{ borderRadius: '12px' }}
              >
                <p className="ant-upload-drag-icon">
                  <UploadOutlined style={{ color: '#6366f1' }} />
                </p>
                <p className="ant-upload-text">Kéo thả tệp tin DOCX đề thi vào đây, hoặc click để tìm</p>
                <p className="ant-upload-hint">Chỉ chấp nhận tệp tin định dạng Microsoft Word (.docx)</p>
              </Upload.Dragger>
            </Form.Item>
          </Form>

          {importedFile && (
            <div style={{ marginTop: '16px', background: '#f8fafc', padding: '12px 20px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text strong>Tệp tin đang mở: <span style={{ color: '#6366f1' }}>{importedFile.name}</span></Text>
              <Text type="secondary">Bóc tách: {importingQuestions.length} câu hỏi</Text>
            </div>
          )}

          {importingQuestions.length > 0 && (
            <div style={{ marginTop: '32px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <Title level={4} style={{ margin: 0 }}>Xem trước câu hỏi bóc tách</Title>
                <Button type="primary" size="large" onClick={saveImportedQuestions} icon={<CheckCircleOutlined />}>
                  Lưu tất cả {importingQuestions.length} câu hỏi
                </Button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {importingQuestions.map((q, idx) => {
                  const hasError = q.correctAnswer === -1;
                  return (
                    <Card 
                      key={idx} 
                      size="small" 
                      style={{ border: hasError ? '1px solid #ef4444' : '1px solid #e2e8f0', borderRadius: '12px' }}
                    >
                      <Space direction="vertical" style={{ width: '100%' }} size="middle">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <Text strong style={{ fontSize: '15px' }}>
                            Câu {idx + 1}: {q.questionContent}
                          </Text>
                          {hasError ? (
                            <Badge status="error" count="Thiếu đáp án đúng">
                              <Tag color="error" icon={<WarningOutlined />}>Lỗi định dạng</Tag>
                            </Badge>
                          ) : (
                            <Tag color="success">Hợp lệ</Tag>
                          )}
                        </div>

                        <div style={{ paddingLeft: '16px' }}>
                          <Radio.Group 
                            value={q.correctAnswer} 
                            onChange={(e) => handlePreviewCorrectAnswerChange(idx, e.target.value)}
                            style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}
                          >
                            {q.answers.map((ans, oIdx) => (
                              <Radio key={oIdx} value={oIdx}>
                                <Text strong={q.correctAnswer === oIdx}>
                                  {String.fromCharCode(65 + oIdx)}. {ans}
                                </Text>
                              </Radio>
                            ))}
                          </Radio.Group>
                        </div>
                      </Space>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )
    }
  ];

  return (
    <Card style={{ borderRadius: '16px' }}>
      <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabItems} />

      {/* EDIT/ADD MODAL */}
      <Modal
        title={editingQuestion?.questionId ? 'Chỉnh sửa Câu hỏi' : 'Thêm Câu hỏi mới'}
        open={isEditModalOpen}
        onOk={handleEditSave}
        onCancel={() => {
          setIsEditModalOpen(false);
          setEditingQuestion(null);
        }}
        okText="Lưu"
        cancelText="Hủy"
        width={700}
        style={{ borderRadius: '16px' }}
      >
        <Form form={editForm} layout="vertical" style={{ marginTop: '16px' }}>
          <Form.Item
            name="questionContent"
            label="Nội dung câu hỏi"
            rules={[{ required: true, message: 'Vui lòng nhập nội dung câu hỏi' }]}
          >
            <Input.TextArea rows={3} placeholder="Nhập câu hỏi trắc nghiệm..." />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="category"
                label="Phân loại"
                rules={[{ required: true, message: 'Vui lòng nhập phân loại học trình' }]}
              >
                <Input placeholder="Ví dụ: Chương 1: An toàn máy tính" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="difficulty" label="Độ khó" initialValue="Medium">
                <Select>
                  <Option value="Easy">Dễ</Option>
                  <Option value="Medium">Trung bình</Option>
                  <Option value="Hard">Khó</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="Các lựa chọn đáp án và đáp án chính xác">
            <Radio.Group style={{ width: '100%' }}>
              <Form.Item 
                name="correctAnswer" 
                rules={[{ required: true, message: 'Vui lòng đánh dấu đáp án đúng!' }]}
                style={{ margin: 0 }}
              >
                <Radio.Group style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '100%' }}>
                  {[0, 1, 2, 3].map((idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <Radio value={idx} style={{ marginRight: 0 }} />
                      <Form.Item
                        name={['answers', idx]}
                        rules={[{ required: true, message: `Nhập đáp án lựa chọn ${String.fromCharCode(65 + idx)}` }]}
                        style={{ margin: 0, flex: 1 }}
                      >
                        <Input placeholder={`Nhập nội dung lựa chọn ${String.fromCharCode(65 + idx)}...`} />
                      </Form.Item>
                    </div>
                  ))}
                </Radio.Group>
              </Form.Item>
            </Radio.Group>
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default QuestionBank;
