class HangmanGame {
    constructor() {
        this.questions = [];
        this.currentQuestion = null;
        this.currentAnswer = '';
        this.guessedLetters = new Set();
        this.correctGuesses = new Set();
        this.lives = 10;
        this.gameEnded = false;
        this.hintUsed = false;
        
        this.initializeElements();
        this.bindEvents();
        this.loadQuestions();
    }

    initializeElements() {
        this.questionText = document.getElementById('question-text');
        this.answerDisplay = document.getElementById('answer-display');
        this.livesText = document.getElementById('lives-text');
        this.gameMessage = document.getElementById('game-message');
        this.hintBtn = document.getElementById('hint-btn');
        this.newGameBtn = document.getElementById('new-game-btn');
        this.letterBtns = document.querySelectorAll('.letter-btn');
    }

    bindEvents() {
        // Letter button clicks
        this.letterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const letter = e.target.dataset.letter;
                this.guessLetter(letter);
            });
        });

        // Control buttons
        this.hintBtn.addEventListener('click', () => this.showHint());
        this.newGameBtn.addEventListener('click', () => this.startNewGame());

        // Keyboard support
        document.addEventListener('keydown', (e) => {
            const letter = e.key.toLowerCase();
            if (letter >= 'a' && letter <= 'z' && !this.gameEnded) {
                this.guessLetter(letter);
            }
        });
    }

    async loadQuestions() {
        try {
            this.showLoading(true);
            const response = await fetch('http://codeapi.net.cws18.my-hosting-panel.com/hangman.php');
            
            if (!response.ok) {
                throw new Error('Failed to fetch questions');
            }
            
            this.questions = await response.json();
            
            if (this.questions && this.questions.length > 0) {
                this.startNewGame();
            } else {
                throw new Error('No questions received');
            }
        } catch (error) {
            console.error('Error loading questions:', error);
            // Fallback questions for testing
            this.questions = [
                {
                    "Question": "Where is the head office of Code Quotient ?",
                    "Answer": "Mohali"
                },
                {
                    "Question": "What is the Capital of Himachal Pradesh ?",
                    "Answer": "Shimla"
                },
                {
                    "Question": "What is the largest planet in our solar system ?",
                    "Answer": "Jupiter"
                },
                {
                    "Question": "What is the capital of France ?",
                    "Answer": "Paris"
                },
                {
                    "Question": "What programming language is used for web development ?",
                    "Answer": "JavaScript"
                }
            ];
            this.startNewGame();
        } finally {
            this.showLoading(false);
        }
    }

    startNewGame() {
        // Reset game state
        this.guessedLetters.clear();
        this.correctGuesses.clear();
        this.lives = 10;
        this.gameEnded = false;
        this.hintUsed = false;

        // Enable all letter buttons
        this.letterBtns.forEach(btn => {
            btn.disabled = false;
            btn.classList.remove('wrong', 'correct');
        });

        // Enable hint button
        this.hintBtn.disabled = false;

        // Clear game message
        this.gameMessage.textContent = '';
        this.gameMessage.className = '';

        // Select random question
        this.currentQuestion = this.questions[Math.floor(Math.random() * this.questions.length)];
        this.currentAnswer = this.currentQuestion.Answer.toLowerCase();

        // Display question and answer
        this.questionText.textContent = this.currentQuestion.Question;
        this.updateAnswerDisplay();
        this.updateLivesDisplay();
    }

    guessLetter(letter) {
        if (this.gameEnded || this.guessedLetters.has(letter)) {
            return;
        }

        this.guessedLetters.add(letter);
        const btn = document.querySelector(`[data-letter="${letter}"]`);
        btn.disabled = true;

        if (this.currentAnswer.includes(letter)) {
            // Correct guess
            this.correctGuesses.add(letter);
            btn.classList.add('correct');
            this.updateAnswerDisplay();
            this.checkWin();
        } else {
            // Wrong guess
            btn.classList.add('wrong');
            this.lives--;
            this.updateLivesDisplay();
            this.checkLose();
        }
    }

    updateAnswerDisplay() {
        let display = '';
        for (let i = 0; i < this.currentAnswer.length; i++) {
            const char = this.currentAnswer[i];
            if (char === ' ') {
                display += '  ';
            } else if (this.correctGuesses.has(char)) {
                display += char.toUpperCase() + ' ';
            } else {
                display += '_ ';
            }
        }
        this.answerDisplay.textContent = display.trim();
    }

    updateLivesDisplay() {
        this.livesText.textContent = `You have ${this.lives} lives`;
        
        // Add critical warning when lives are low
        if (this.lives <= 3) {
            this.livesText.classList.add('lives-critical');
        } else {
            this.livesText.classList.remove('lives-critical');
        }
    }

    checkWin() {
        const uniqueLetters = new Set(this.currentAnswer.replace(/\s/g, ''));
        const guessedUniqueLetters = new Set([...this.correctGuesses].filter(letter => 
            this.currentAnswer.includes(letter)
        ));

        if (uniqueLetters.size === guessedUniqueLetters.size) {
            this.gameEnded = true;
            this.showGameMessage('🎉 Congratulations! You Won! 🎉', 'win-message');
            this.disableAllLetters();
        }
    }

    checkLose() {
        if (this.lives <= 0) {
            this.gameEnded = true;
            this.showGameMessage(`💀 Game Over! The answer was: ${this.currentAnswer.toUpperCase()} 💀`, 'lose-message');
            this.disableAllLetters();
            // Reveal the complete answer
            this.revealAnswer();
        }
    }

    revealAnswer() {
        let display = '';
        for (let i = 0; i < this.currentAnswer.length; i++) {
            const char = this.currentAnswer[i];
            if (char === ' ') {
                display += '  ';
            } else {
                display += char.toUpperCase() + ' ';
            }
        }
        this.answerDisplay.textContent = display.trim();
    }

    showHint() {
        if (this.hintUsed || this.gameEnded) {
            return;
        }

        this.hintUsed = true;
        this.hintBtn.disabled = true;

        // Find a letter that hasn't been guessed yet
        const unguessedLetters = [];
        for (let char of this.currentAnswer) {
            if (char !== ' ' && !this.guessedLetters.has(char) && !unguessedLetters.includes(char)) {
                unguessedLetters.push(char);
            }
        }

        if (unguessedLetters.length > 0) {
            // Reveal a random unguessed letter
            const hintLetter = unguessedLetters[Math.floor(Math.random() * unguessedLetters.length)];
            this.guessLetter(hintLetter);
            
            // Show hint message temporarily
            const originalText = this.gameMessage.textContent;
            const originalClass = this.gameMessage.className;
            
            this.gameMessage.textContent = `💡 Hint: Letter "${hintLetter.toUpperCase()}" revealed!`;
            this.gameMessage.className = 'hint-message';
            
            setTimeout(() => {
                this.gameMessage.textContent = originalText;
                this.gameMessage.className = originalClass;
            }, 2000);
        }
    }

    showGameMessage(message, className) {
        this.gameMessage.textContent = message;
        this.gameMessage.className = className;
    }

    disableAllLetters() {
        this.letterBtns.forEach(btn => {
            btn.disabled = true;
        });
    }

    showLoading(show) {
        const container = document.querySelector('.container');
        if (show) {
            container.classList.add('loading');
            this.questionText.textContent = 'Loading questions...';
        } else {
            container.classList.remove('loading');
        }
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new HangmanGame();
});

// Add some additional CSS for hint message
const style = document.createElement('style');
style.textContent = `
    .hint-message {
        background: #FF9800;
        color: white;
        font-size: 1.2rem !important;
        padding: 10px 20px !important;
        border-radius: 8px;
        box-shadow: 0 5px 15px rgba(255, 152, 0, 0.4);
    }
`;
document.head.appendChild(style);
