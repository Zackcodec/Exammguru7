let currentCategory = '';
let currentQuestionIndex = 0;
let questions = [];
let userAnswers = [];
let timer;
let timePerQuestion = 30; // 30 seconds per question

// -----------------------------
// Start Quiz using local JSON
// -----------------------------

async function startQuiz(category) {
  currentCategory = category;
  currentQuestionIndex = 0;
  userAnswers = [];

  try {
    const response = await fetch('questions.json');
    const allQuestions = await response.json();
    questions = allQuestions[category] || [];

    if (questions.length === 0) {
      alert("No questions available for this category!");
      return;
    }

    localStorage.setItem('questions', JSON.stringify(questions));
    localStorage.setItem('category', currentCategory);
    window.location.href = 'quiz.html';

  } catch (err) {
    console.error(err);
    alert("Failed to load questions!");
  }
}


// -----------------------------
// Quiz Page Logic
// -----------------------------
window.onload = function() {
  if(window.location.href.includes('quiz.html')) {
    const storedQuestions = JSON.parse(localStorage.getItem('questions'));
    const storedCategory = localStorage.getItem('category');
    if(storedQuestions){
      questions = storedQuestions;
      currentCategory = storedCategory;
      document.getElementById('quiz-title').innerText = currentCategory + " Quiz";
      showQuestion();
    }
  }
}

// -----------------------------
// Show Single Question
// -----------------------------
function showQuestion() {
  const container = document.getElementById('question-container');
  container.innerHTML = '';

  if(currentQuestionIndex < 0) currentQuestionIndex = 0;
  if(currentQuestionIndex >= questions.length) currentQuestionIndex = questions.length - 1;

  const q = questions[currentQuestionIndex];

  const questionEl = document.createElement('h3');
  questionEl.innerText = `Q${currentQuestionIndex + 1}: ${q.question}`;
  container.appendChild(questionEl);

  // Timer
  let timeLeft = timePerQuestion;
  const timerEl = document.createElement('p');
  timerEl.id = "timer";
  container.appendChild(timerEl);

  clearInterval(timer);
  timer = setInterval(() => {
    if(timeLeft <= 0){
      clearInterval(timer);
      currentQuestionIndex++;
      showQuestion();
    } else {
      timerEl.innerText = `Time Left: ${timeLeft}s`;
      timeLeft--;
    }
  }, 1000);

  // Options
  q.options.forEach(opt => {
    const btn = document.createElement('button');
    btn.innerText = opt;
    btn.classList.add('option-btn');

    if(userAnswers[currentQuestionIndex] === opt) btn.style.backgroundColor = "#007bff";

    btn.onclick = () => {
      userAnswers[currentQuestionIndex] = opt;
      showQuestion();
    };
    container.appendChild(btn);
  });

  // Navigation
  const navDiv = document.createElement('div');
  navDiv.style.marginTop = '20px';

  const prevBtn = document.createElement('button');
  prevBtn.innerText = "Previous";
  prevBtn.onclick = () => {
    currentQuestionIndex--;
    showQuestion();
  };
  prevBtn.disabled = currentQuestionIndex === 0;
  navDiv.appendChild(prevBtn);

  const nextBtn = document.createElement('button');
  nextBtn.innerText = "Next";
  nextBtn.style.marginLeft = "10px";
  nextBtn.onclick = () => {
    currentQuestionIndex++;
    showQuestion();
  };
  nextBtn.disabled = currentQuestionIndex === questions.length -1;
  navDiv.appendChild(nextBtn);

  const submitBtn = document.createElement('button');
  submitBtn.innerText = "Submit";
  submitBtn.style.marginLeft = "10px";
  submitBtn.onclick = showResult;
  navDiv.appendChild(submitBtn);

  container.appendChild(navDiv);

  // Ad Placeholder
  const adDiv = document.createElement('div');
  adDiv.style.marginTop = "20px";
  adDiv.style.border = "1px solid #ccc";
  adDiv.style.padding = "10px";
  adDiv.innerText = "[Ad Placeholder]";
  container.appendChild(adDiv);
}

// -----------------------------
// Show Final Result
// -----------------------------
function showResult() {
  clearInterval(timer);
  let score = 0;
  questions.forEach((q, index) => {
    if(userAnswers[index] === q.answer) score++;
  });

  const container = document.getElementById('question-container');
  container.innerHTML = `<h2>Quiz Finished!</h2>
                         <p>Score: ${score} / ${questions.length}</p>
                         <p>Correct: ${score}</p>
                         <p>Incorrect: ${questions.length - score}</p>`;

  questions.forEach((q, index) => {
    const ans = document.createElement('p');
    ans.innerText = `Q${index+1}: Correct → ${q.answer}, Your → ${userAnswers[index] || "Not Answered"}`;
    container.appendChild(ans);
  });

  // Leaderboard
  let leaderboard = JSON.parse(localStorage.getItem('leaderboard')) || [];
  leaderboard.push({category: currentCategory, score: score});
  localStorage.setItem('leaderboard', JSON.stringify(leaderboard));

  const lb = document.createElement('div');
  lb.innerHTML = `<h3>Leaderboard (Last Attempts)</h3>`;
  leaderboard.slice(-5).reverse().forEach(entry => {
    const p = document.createElement('p');
    p.innerText = `${entry.category}: ${entry.score}/${questions.length}`;
    lb.appendChild(p);
  });
  container.appendChild(lb);
}
