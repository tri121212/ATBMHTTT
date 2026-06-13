import initialQuestions from './initialQuestions.json';

const STORAGE_KEYS = {
  QUESTIONS: 'exam_prep_questions',
  BOOKMARKS: 'exam_prep_bookmarks',
  HISTORY: 'exam_prep_history',
};

// Initialize localStorage with initial parsed questions if empty
export const initializeStorage = () => {
  if (!localStorage.getItem(STORAGE_KEYS.QUESTIONS)) {
    localStorage.setItem(STORAGE_KEYS.QUESTIONS, JSON.stringify(initialQuestions));
  }
  if (!localStorage.getItem(STORAGE_KEYS.BOOKMARKS)) {
    localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify([]));
  }
  if (!localStorage.getItem(STORAGE_KEYS.HISTORY)) {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify([]));
  }
};

// --- Question Bank Operations ---
export const getQuestions = () => {
  initializeStorage();
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.QUESTIONS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    
    // Defensive filter to remove any malformed questions that crash rendering
    return parsed.filter(q => 
      q && 
      typeof q === 'object' && 
      typeof q.questionContent === 'string' && 
      Array.isArray(q.answers)
    );
  } catch (e) {
    console.error('Error reading questions from storage', e);
    return [];
  }
};

export const saveQuestions = (questions) => {
  localStorage.setItem(STORAGE_KEYS.QUESTIONS, JSON.stringify(questions));
};

export const addQuestion = (question) => {
  const questions = getQuestions();
  const newQuestion = {
    ...question,
    questionId: `q_custom_${Date.now()}`,
    createdAt: new Date().toISOString()
  };
  questions.unshift(newQuestion); // Put custom questions first
  saveQuestions(questions);
  return newQuestion;
};

export const updateQuestion = (updatedQ) => {
  const questions = getQuestions();
  const index = questions.findIndex(q => q.questionId === updatedQ.questionId);
  if (index !== -1) {
    questions[index] = { ...questions[index], ...updatedQ };
    saveQuestions(questions);
    return true;
  }
  return false;
};

export const deleteQuestion = (questionId) => {
  let questions = getQuestions();
  questions = questions.filter(q => q.questionId !== questionId);
  saveQuestions(questions);
  // Also remove from bookmarks if present
  let bookmarks = getBookmarks();
  if (bookmarks.includes(questionId)) {
    bookmarks = bookmarks.filter(id => id !== questionId);
    saveBookmarks(bookmarks);
  }
};

// --- Bookmark Operations ---
export const getBookmarks = () => {
  initializeStorage();
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.BOOKMARKS)) || [];
  } catch (e) {
    console.error('Error reading bookmarks from storage', e);
    return [];
  }
};

export const saveBookmarks = (bookmarks) => {
  localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(bookmarks));
};

export const toggleBookmark = (questionId) => {
  const bookmarks = getBookmarks();
  const index = bookmarks.indexOf(questionId);
  let isBookmarkedNow = false;
  if (index === -1) {
    bookmarks.push(questionId);
    isBookmarkedNow = true;
  } else {
    bookmarks.splice(index, 1);
  }
  saveBookmarks(bookmarks);
  return isBookmarkedNow;
};

export const isBookmarked = (questionId) => {
  return getBookmarks().includes(questionId);
};

// --- History Operations ---
export const getHistory = () => {
  initializeStorage();
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.HISTORY)) || [];
  } catch (e) {
    console.error('Error reading history from storage', e);
    return [];
  }
};

export const addHistoryRecord = (record) => {
  const history = getHistory();
  const newRecord = {
    ...record,
    historyId: `h_${Date.now()}`,
    completedAt: new Date().toISOString()
  };
  history.unshift(newRecord); // Recent records first
  localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
  return newRecord;
};

export const deleteHistoryRecord = (historyId) => {
  let history = getHistory();
  history = history.filter(h => h.historyId !== historyId);
  localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
};

// --- Aggregated Statistics for Dashboard ---
export const getDashboardStats = () => {
  const questions = getQuestions();
  const history = getHistory();
  const bookmarks = getBookmarks();
  
  const totalQuestions = questions.length;
  const totalAttempts = history.length;
  
  const practiceAttempts = history.filter(h => h.examType === 'Practice');
  const mockAttempts = history.filter(h => h.examType === 'Mock Exam');
  
  const totalPractice = practiceAttempts.length;
  const totalMock = mockAttempts.length;
  
  // Calculate average score
  let averageScore = 0;
  if (totalAttempts > 0) {
    const sum = history.reduce((acc, h) => acc + h.score, 0);
    averageScore = Math.round(sum / totalAttempts);
  }
  
  // Line Chart: Score progress over time (last 10 attempts in chronological order)
  const lineChartData = [...history]
    .slice(0, 10)
    .reverse()
    .map(h => ({
      date: new Date(h.completedAt).toLocaleDateString('vi-VN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
      score: h.score,
      type: h.examType === 'Practice' ? 'Luyện tập' : 'Thi thử'
    }));
    
  // Pie Chart: Total Correct vs Incorrect answers across all attempts
  let totalCorrectAnswers = 0;
  let totalIncorrectAnswers = 0;
  history.forEach(h => {
    totalCorrectAnswers += h.correctAnswers;
    totalIncorrectAnswers += (h.totalQuestions - h.correctAnswers);
  });
  
  const pieChartData = [
    { name: 'Trả lời đúng', value: totalCorrectAnswers, color: '#10b981' },
    { name: 'Trả lời sai', value: totalIncorrectAnswers, color: '#ef4444' }
  ];
  
  // If there is no history, add empty placeholders so graphs look tidy
  if (totalCorrectAnswers === 0 && totalIncorrectAnswers === 0) {
    pieChartData[0].value = 1; // 1 correct placeholder
    pieChartData[1].value = 0;
  }
  
  // Bar Chart: Completed questions grouped by category
  // We can group correct and incorrect by category across history logs,
  // or simply display category distribution of total answered questions.
  const categoryStats = {};
  history.forEach(h => {
    // If the attempt details has categories log, aggregate, otherwise use its primary category
    const category = h.category || 'Chung';
    if (!categoryStats[category]) {
      categoryStats[category] = 0;
    }
    categoryStats[category] += h.totalQuestions;
  });
  
  // Convert to chart format
  const barChartData = Object.keys(categoryStats).map(cat => ({
    name: cat.length > 20 ? cat.substring(0, 17) + '...' : cat,
    'Số câu hoàn thành': categoryStats[cat]
  }));
  
  // Recent 5 activity items
  const recentActivities = history.slice(0, 5).map(h => ({
    id: h.historyId,
    type: h.examType,
    score: h.score,
    total: h.totalQuestions,
    correct: h.correctAnswers,
    category: h.category || 'Tất cả các phần',
    completedAt: h.completedAt
  }));
  
  return {
    totalQuestions,
    totalPractice,
    totalMock,
    totalBookmarks: bookmarks.length,
    averageScore,
    lineChartData,
    pieChartData,
    barChartData,
    recentActivities
  };
};
