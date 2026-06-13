import mammoth from 'mammoth';

const cleanText = (t) => {
  if (!t) return '';
  return t.replace(/\u00a0/g, ' ').trim();
};

const isLowercase = (char) => {
  if (!char) return false;
  return char !== char.toUpperCase() && char === char.toLowerCase();
};

const parseHtmlQuestions = (html, defaultCategory, filename) => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const paragraphElements = Array.from(doc.querySelectorAll('p'));

  const rawParas = [];
  paragraphElements.forEach((p, idx) => {
    const text = cleanText(p.textContent);
    // mammoth formats bold runs as <strong>...</strong> or <b>...</b>
    const hasBold = p.querySelector('strong, b') !== null;
    if (text) {
      rawParas.push({
        idx,
        text,
        hasBold,
      });
    }
  });

  // Regular expression to match question headers: starts with number + divider
  const qStartRegex = /^\s*(\d+)[\.\:\)]\s/;
  const optionPrefixRegex = /^[a-zA-Z\d]+[\.\)\-]\s/;

  // Group paragraphs into blocks by numbered questions
  const blocks = [];
  let currentBlock = [];

  rawParas.forEach((p) => {
    const text = p.text;
    // Skip comments
    if (text.startsWith('//') || text.startsWith('///')) {
      return;
    }

    const isNumbered = qStartRegex.test(text) || text.toLowerCase().startsWith('câu ');

    if (isNumbered) {
      if (currentBlock.length > 0) {
        blocks.push(currentBlock);
      }
      currentBlock = [p];
    } else {
      if (currentBlock.length > 0) {
        currentBlock.push(p);
      } else {
        currentBlock = [p];
      }
    }
  });

  if (currentBlock.length > 0) {
    blocks.push(currentBlock);
  }

  const parsedQuestions = [];
  let qGlobalId = 1;

  blocks.forEach((block) => {
    let items = [...block];

    // 1. Merge lowercase continuations if items count > 5
    let changed = true;
    while (items.length > 5 && changed) {
      changed = false;
      for (let i = 1; i < items.length; i++) {
        const text = items[i].text;
        const firstChar = text.charAt(0);
        if (isLowercase(firstChar) && !optionPrefixRegex.test(text)) {
          items[i - 1].text += ' ' + text;
          if (items[i].hasBold) {
            items[i - 1].hasBold = true;
          }
          items.splice(i, 1);
          changed = true;
          break;
        }
      }
    }

    // 2. Merge pre-options prefix shifts if items count > 5
    if (items.length > 5) {
      let aIdx = -1;
      for (let i = 1; i < items.length; i++) {
        const t = items[i].text;
        if (t.startsWith('A.') || t.startsWith('a.') || t.startsWith('A. ') || t.startsWith('a. ')) {
          aIdx = i;
          break;
        }
      }
      if (aIdx > 1) {
        for (let i = 1; i < aIdx; i++) {
          items[0].text += ' ' + items[i].text;
          if (items[i].hasBold) {
            items[0].hasBold = true;
          }
        }
        items = [items[0], ...items.slice(aIdx)];
      }
    }

    // 3. Chunk block into groups of 5 (1 question + 4 options)
    const chunks = [];
    if (items.length === 5) {
      chunks.push(items);
    } else if (items.length > 5 && items.length % 5 === 0) {
      for (let chunkStart = 0; chunkStart < items.length; chunkStart += 5) {
        chunks.push(items.slice(chunkStart, chunkStart + 5));
      }
    } else {
      // Fallback: take first paragraph as question and subsequent as options
      chunks.push(items.slice(0, 5));
    }

    chunks.forEach((chunk) => {
      if (chunk.length < 2) return; // Skip invalid chunks

      const qText = chunk[0].text;
      
      // Clean up leading numbers/Câu indices
      let qTextClean = qText.replace(qStartRegex, '').trim();
      qTextClean = qTextClean.replace(/^câu\s+\d+[\.\:\-]\s*/i, '').trim();

      const options = [];
      let correctAnswerIdx = -1;

      chunk.slice(1).forEach((optItem, oIdx) => {
        let optTextClean = optItem.text.replace(optionPrefixRegex, '').trim();
        options.push(optTextClean);
        
        if (optItem.hasBold) {
          if (correctAnswerIdx === -1) {
            correctAnswerIdx = oIdx;
          }
        }
      });

      // Default difficulty distribution
      let difficulty = 'Medium';
      if (qGlobalId % 3 === 0) {
        difficulty = 'Easy';
      } else if (qGlobalId % 7 === 0) {
        difficulty = 'Hard';
      }

      parsedQuestions.push({
        questionId: `q_imported_${Date.now()}_${qGlobalId}`,
        questionContent: qTextClean,
        answers: options,
        correctAnswer: correctAnswerIdx, // -1 means warning (will flag in preview list)
        category: defaultCategory,
        difficulty,
        sourceFile: filename || 'DOCX Upload',
        createdAt: new Date().toISOString(),
      });
      qGlobalId++;
    });
  });

  return parsedQuestions;
};

export const parseDocxFile = (file, categoryName = 'Chương ôn tập mới') => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (event) => {
      const arrayBuffer = event.target.result;
      try {
        const result = await mammoth.convertToHtml({ arrayBuffer });
        const html = result.value;
        const questions = parseHtmlQuestions(html, categoryName, file.name);
        resolve({
          questions,
          warnings: result.messages,
        });
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });
};
