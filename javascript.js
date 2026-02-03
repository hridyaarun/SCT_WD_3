// Quiz Data with Multiple Question Types
const quizData = [
    {
        id: 1,
        type: "single-select",
        question: "What is the capital of France?",
        options: ["London", "Berlin", "Paris", "Madrid"],
        correctAnswer: 2,
        explanation: "Paris is the capital and most populous city of France."
    },
    {
        id: 2,
        type: "multiple-select",
        question: "Which of the following are programming languages? (Select all that apply)",
        options: ["Python", "Photoshop", "JavaScript", "HTML", "Java"],
        correctAnswers: [0, 2, 4],
        explanation: "Python, JavaScript, and Java are programming languages. Photoshop is an image editor and HTML is a markup language (though sometimes used with programming)."
    },
    {
        id: 3,
        type: "true-false",
        question: "The Earth is flat.",
        options: ["True", "False"],
        correctAnswer: 1,
        explanation: "The Earth is an oblate spheroid (roughly sphere-shaped), not flat."
    },
    {
        id: 4,
        type: "fill-blank",
        question: "The largest planet in our solar system is ______.",
        correctAnswer: "jupiter",
        explanation: "Jupiter is the largest planet in our solar system, with a mass more than twice that of all other planets combined."
    },
    {
        id: 5,
        type: "single-select",
        question: "Who wrote 'Romeo and Juliet'?",
        options: ["Jane Austen", "Charles Dickens", "William Shakespeare", "Leo Tolstoy"],
        correctAnswer: 2,
        explanation: "William Shakespeare wrote 'Romeo and Juliet' in the late 16th century."
    },
    {
        id: 6,
        type: "multiple-select",
        question: "Which of these are elements? (Select all that apply)",
        options: ["Oxygen", "Water", "Nitrogen", "Salt", "Hydrogen"],
        correctAnswers: [0, 2, 4],
        explanation: "Oxygen, Nitrogen, and Hydrogen are chemical elements. Water and Salt are compounds."
    },
    {
        id: 7,
        type: "fill-blank",
        question: "The chemical symbol for Gold is ______.",
        correctAnswer: "au",
        explanation: "Au is the chemical symbol for Gold, derived from its Latin name 'aurum'."
    },
    {
        id: 8,
        type: "true-false",
        question: "The human brain uses 100% of its capacity.",
        options: ["True", "False"],
        correctAnswer: 1,
        explanation: "This is a myth. Most neuroscientists agree that humans use virtually all of their brains, and most of the brain is almost always active."
    }
];

// Global Variables
let currentQuestionIndex = 0;
let userAnswers = [];
let quizStarted = false;

// Initialize user answers array
function initializeAnswers() {
    userAnswers = quizData.map(() => null);
}

// Start the quiz
function startQuiz() {
    initializeAnswers();
    currentQuestionIndex = 0;
    quizStarted = true;
    
    document.getElementById('startScreen').classList.remove('active');
    document.getElementById('quizScreen').classList.add('active');
    document.getElementById('totalQuestions').textContent = quizData.length;
    
    displayQuestion();
}

// Display current question
function displayQuestion() {
    const question = quizData[currentQuestionIndex];
    const questionNumber = currentQuestionIndex + 1;
    
    // Update progress
    document.getElementById('currentQuestion').textContent = questionNumber;
    const progress = (questionNumber / quizData.length) * 100;
    document.getElementById('progressFill').style.width = progress + '%';
    
    // Display question
    document.getElementById('questionText').textContent = question.question;
    
    // Display question type
    const typeMap = {
        'single-select': 'Single Choice',
        'multiple-select': 'Multiple Choice',
        'true-false': 'True/False',
        'fill-blank': 'Fill in the Blank'
    };
    document.getElementById('questionType').textContent = typeMap[question.type];
    
    // Clear previous answers
    document.getElementById('answersContainer').innerHTML = '';
    document.getElementById('fillBlankContainer').style.display = 'none';
    document.getElementById('fillBlankInput').value = '';
    
    // Display appropriate answer type
    if (question.type === 'fill-blank') {
        document.getElementById('fillBlankContainer').style.display = 'block';
        document.getElementById('fillBlankInput').value = userAnswers[currentQuestionIndex] || '';
        document.getElementById('fillBlankInput').focus();
    } else {
        displayOptions(question);
    }
    
    // Update button states
    document.getElementById('prevBtn').disabled = currentQuestionIndex === 0;
    document.getElementById('nextBtn').textContent = currentQuestionIndex === quizData.length - 1 ? 'Submit Quiz' : 'Next →';
}

// Display answer options
function displayOptions(question) {
    const container = document.getElementById('answersContainer');
    const isMultiSelect = question.type === 'multiple-select';
    
    question.options.forEach((option, index) => {
        const label = document.createElement('label');
        label.className = 'option-label';
        
        const input = document.createElement('input');
        input.type = isMultiSelect ? 'checkbox' : 'radio';
        input.name = 'answer';
        input.value = index;
        
        // Restore previous answer
        if (isMultiSelect) {
            if (Array.isArray(userAnswers[currentQuestionIndex]) && 
                userAnswers[currentQuestionIndex].includes(index)) {
                input.checked = true;
            }
        } else {
            if (userAnswers[currentQuestionIndex] === index) {
                input.checked = true;
            }
        }
        
        input.addEventListener('change', () => saveAnswer());
        
        const span = document.createElement('span');
        span.textContent = option;
        
        label.appendChild(input);
        label.appendChild(span);
        container.appendChild(label);
    });
}

// Save answer
function saveAnswer() {
    const question = quizData[currentQuestionIndex];
    
    if (question.type === 'multiple-select') {
        const checkboxes = document.querySelectorAll('input[type="checkbox"]');
        const selectedAnswers = Array.from(checkboxes)
            .filter(cb => cb.checked)
            .map(cb => parseInt(cb.value));
        userAnswers[currentQuestionIndex] = selectedAnswers.length > 0 ? selectedAnswers : null;
    } else if (question.type === 'fill-blank') {
        const value = document.getElementById('fillBlankInput').value.trim();
        userAnswers[currentQuestionIndex] = value || null;
    } else {
        const radios = document.querySelectorAll('input[type="radio"]');
        const selected = Array.from(radios).find(r => r.checked);
        userAnswers[currentQuestionIndex] = selected ? parseInt(selected.value) : null;
    }
}

// Navigate to next question
function nextQuestion() {
    saveAnswer();
    
    if (currentQuestionIndex < quizData.length - 1) {
        currentQuestionIndex++;
        displayQuestion();
    } else {
        submitQuiz();
    }
}

// Navigate to previous question
function previousQuestion() {
    saveAnswer();
    
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        displayQuestion();
    }
}

// Submit quiz and calculate score
function submitQuiz() {
    saveAnswer();
    const score = calculateScore();
    displayResults(score);
}

// Calculate score
function calculateScore() {
    let correct = 0;
    
    quizData.forEach((question, index) => {
        const userAnswer = userAnswers[index];
        
        if (question.type === 'multiple-select') {
            if (Array.isArray(userAnswer) && Array.isArray(question.correctAnswers)) {
                const sortedUser = [...userAnswer].sort();
                const sortedCorrect = [...question.correctAnswers].sort();
                if (JSON.stringify(sortedUser) === JSON.stringify(sortedCorrect)) {
                    correct++;
                }
            }
        } else if (question.type === 'fill-blank') {
            if (userAnswer && userAnswer.toLowerCase() === question.correctAnswer.toLowerCase()) {
                correct++;
            }
        } else {
            if (userAnswer === question.correctAnswer) {
                correct++;
            }
        }
    });
    
    return {
        correct,
        total: quizData.length,
        percentage: Math.round((correct / quizData.length) * 100)
    };
}

// Display results
function displayResults(score) {
    document.getElementById('quizScreen').classList.remove('active');
    document.getElementById('resultsScreen').classList.add('active');
    
    document.getElementById('finalScore').textContent = score.correct;
    document.getElementById('totalScore').textContent = score.total;
    document.getElementById('percentageScore').textContent = score.percentage + '%';
    
    // Display message based on score
    const messages = {
        excellent: 'Outstanding! You are a quiz master! 🌟',
        great: 'Great job! You know your stuff! 👏',
        good: 'Good effort! Keep learning! 📚',
        fair: 'Nice try! Review and try again! 💪',
        needswork: 'Keep practicing! You\'ll improve! 🚀'
    };
    
    let message;
    if (score.percentage >= 90) message = messages.excellent;
    else if (score.percentage >= 75) message = messages.great;
    else if (score.percentage >= 60) message = messages.good;
    else if (score.percentage >= 40) message = messages.fair;
    else message = messages.needswork;
    
    document.getElementById('resultMessage').textContent = message;
    
    // Display detailed results
    displayDetailedResults(score);
}

// Display detailed results
function displayDetailedResults(score) {
    const container = document.getElementById('resultsDetails');
    container.innerHTML = '';
    
    const details = document.createElement('div');
    details.className = 'results-breakdown';
    
    quizData.forEach((question, index) => {
        const isCorrect = checkAnswer(question, userAnswers[index]);
        const resultDiv = document.createElement('div');
        resultDiv.className = `result-item ${isCorrect ? 'correct' : 'incorrect'}`;
        
        const icon = isCorrect ? '✓' : '✗';
        resultDiv.innerHTML = `
            <p><strong>${icon} Question ${index + 1}:</strong> ${question.question}</p>
            <p class="user-answer"><em>Your answer:</em> ${formatUserAnswer(question, userAnswers[index])}</p>
            ${!isCorrect ? `<p class="correct-answer"><em>Correct answer:</em> ${formatCorrectAnswer(question)}</p>` : ''}
        `;
        
        details.appendChild(resultDiv);
    });
    
    container.appendChild(details);
}

// Check if answer is correct
function checkAnswer(question, userAnswer) {
    if (question.type === 'multiple-select') {
        if (!Array.isArray(userAnswer)) return false;
        const sortedUser = [...userAnswer].sort();
        const sortedCorrect = [...question.correctAnswers].sort();
        return JSON.stringify(sortedUser) === JSON.stringify(sortedCorrect);
    } else if (question.type === 'fill-blank') {
        return userAnswer && userAnswer.toLowerCase() === question.correctAnswer.toLowerCase();
    } else {
        return userAnswer === question.correctAnswer;
    }
}

// Format user answer for display
function formatUserAnswer(question, answer) {
    if (answer === null) return 'Not answered';
    
    if (question.type === 'multiple-select') {
        return answer.map(i => question.options[i]).join(', ');
    } else if (question.type === 'fill-blank') {
        return answer;
    } else {
        return question.options[answer];
    }
}

// Format correct answer for display
function formatCorrectAnswer(question) {
    if (question.type === 'multiple-select') {
        return question.correctAnswers.map(i => question.options[i]).join(', ');
    } else if (question.type === 'fill-blank') {
        return question.correctAnswer;
    } else {
        return question.options[question.correctAnswer];
    }
}

// Review answers
function reviewAnswers() {
    document.getElementById('resultsScreen').classList.remove('active');
    document.getElementById('reviewScreen').classList.add('active');
    
    const reviewContent = document.getElementById('reviewContent');
    reviewContent.innerHTML = '';
    
    quizData.forEach((question, index) => {
        const isCorrect = checkAnswer(question, userAnswers[index]);
        const reviewItem = document.createElement('div');
        reviewItem.className = `review-item ${isCorrect ? 'correct' : 'incorrect'}`;
        
        const icon = isCorrect ? '✓' : '✗';
        reviewItem.innerHTML = `
            <div class="review-question">
                <h3>${icon} Question ${index + 1}: ${question.question}</h3>
                <p class="question-type">Type: ${getQuestionType(question.type)}</p>
            </div>
            <div class="review-answer">
                <p><strong>Your answer:</strong> ${formatUserAnswer(question, userAnswers[index])}</p>
                ${!isCorrect ? `<p><strong>Correct answer:</strong> ${formatCorrectAnswer(question)}</p>` : ''}
                <p><em>Explanation:</em> ${question.explanation}</p>
            </div>
        `;
        
        reviewContent.appendChild(reviewItem);
    });
}

// Get question type label
function getQuestionType(type) {
    const map = {
        'single-select': 'Single Choice',
        'multiple-select': 'Multiple Choice',
        'true-false': 'True/False',
        'fill-blank': 'Fill in the Blank'
    };
    return map[type];
}

// Go back to results
function goBackToResults() {
    document.getElementById('reviewScreen').classList.remove('active');
    document.getElementById('resultsScreen').classList.add('active');
}

// Restart quiz
function restartQuiz() {
    document.getElementById('resultsScreen').classList.remove('active');
    document.getElementById('startScreen').classList.add('active');
}

// Allow Enter key to submit fill-blank answers
document.addEventListener('DOMContentLoaded', function() {
    document.addEventListener('keypress', function(event) {
        if (event.key === 'Enter' && document.getElementById('quizScreen').classList.contains('active')) {
            const fillBlankInput = document.getElementById('fillBlankInput');
            if (fillBlankInput && fillBlankInput.offsetParent !== null) {
                nextQuestion();
            }
        }
    });
});
