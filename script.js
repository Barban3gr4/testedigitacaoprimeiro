const wordList = [
    "o", "a", "que", "e", "do", "da", "em", "um", "para", "é", "com", "não", "uma", "os", "no", "se", "na", "por", "mais", "as", "dos", "como", "mas", "foi", "ao", "ele", "das", "tem", "à", "seu", "sua", "ou", "ser", "quando", "muito", "há", "nos", "já", "está", "eu", "também", "só", "pelo", "pela", "até", "isso", "ela", "entre", "depois", "sem", "mesmo", "aos", "ter", "seus", "quem", "nas", "me", "esse", "eles", "estão", "você", "tinha", "foram", "essa", "num", "quer", "estava", "tudo", "suas", "neste", "fazer", "cada", "deveria", "toda", "outro", "outra", "podem", "era", "sobre", "numa", "pelas", "através", "ainda", "alguns", "grande", "primeiro", "pode", "isso", "casa", "tempo", "ano", "dia", "vez", "estado", "presidente", "país", "cidade", "caso", "pessoa", "grupo", "forma", "governo", "parte", "vida", "homem", "trabalho", "fim", "bem", "novo", "meses", "agora", "durante", "pouco", "todos", "primeira", "três", "maior", "último", "esses", "essas", "dois", "duas", "mundo", "quem", "onde", "qual", "quais", "quase", "sempre", "nada", "melhor", "vários", "segundo", "ponto", "quatro", "meio", "enquanto", "projeto", "lei", "sistema", "geral", "água", "valor", "corpo", "empresa", "exemplo", "nossa", "nosso", "possível", "então", "desde", "ponto", "importante", "família", "problema", "direito", "região", "mão", "carro", "filho", "estudo", "nível", "atrás", "atitude", "além", "social", "contra", "exatamente", "especial", "longo", "momento", "acontece", "diferente", "política", "processo", "história", "interesses", "condições", "quinta", "sistema", "trabalho", "escola", "relação", "política", "questão", "grande", "pequeno", "importante", "necessário", "possível", "impossível", "claro", "verdade", "certeza", "conhecimento", "cultura", "estudo", "ensino", "ciência", "tecnologia", "internet", "computador", "celular", "mensagem", "comunicação", "informação", "notícia", "jornal", "livro", "página", "palavra", "leitura", "escrita"
];

const wordsDisplay = document.getElementById('words-display');
const wordInput = document.getElementById('word-input');
const timerDisplay = document.getElementById('timer-display');
const wpmDisplay = document.getElementById('wpm-display');
const restartBtn = document.getElementById('restart-btn');
const modalRestartBtn = document.getElementById('modal-restart-btn');
const resultsModal = document.getElementById('results-modal');

// State
let activeWords = [];
let currentWordIndex = 0;
let timeLeft = 60;
let timer = null;
let isStarted = false;
let correctWordsCount = 0;
let incorrectWordsCount = 0;
let totalKeystrokes = 0;
let correctKeystrokes = 0;

function initGame() {
    // Reset state
    activeWords = [];
    currentWordIndex = 0;
    timeLeft = 60;
    isStarted = false;
    correctWordsCount = 0;
    incorrectWordsCount = 0;
    totalKeystrokes = 0;
    correctKeystrokes = 0;
    clearInterval(timer);
    
    timerDisplay.textContent = '60s';
    wpmDisplay.textContent = '0';
    wordInput.value = '';
    wordInput.disabled = false;
    resultsModal.classList.add('hidden');
    
    // Generate words
    for (let i = 0; i < 300; i++) {
        const rand = Math.floor(Math.random() * wordList.length);
        activeWords.push(wordList[rand]);
    }
    
    renderWords();
    wordInput.focus();
}

function renderWords() {
    wordsDisplay.innerHTML = '';
    wordsDisplay.scrollTop = 0; // Reset scroll
    activeWords.forEach((word, index) => {
        const span = document.createElement('span');
        span.textContent = word;
        span.className = 'word';
        if (index === 0) span.classList.add('current');
        span.id = `word-${index}`;
        wordsDisplay.appendChild(span);
    });
}

function startTimer() {
    isStarted = true;
    timer = setInterval(() => {
        timeLeft--;
        timerDisplay.textContent = `${timeLeft}s`;
        
        updatePPM();
        
        if (timeLeft <= 0) {
            finishGame();
        }
    }, 1000);
}

function updatePPM() {
    const secondsPassed = 60 - timeLeft;
    const minutesPassed = secondsPassed / 60;
    
    if (secondsPassed > 2) { // Wait 2 seconds for a more stable start
        // Formula padrão: (Toques Corretos / 5) / Minutos
        // Isso é mais preciso que contar apenas palavras completas
        const ppm = Math.round((correctKeystrokes / 5) / minutesPassed);
        wpmDisplay.textContent = ppm;
    }
}

function finishGame() {
    clearInterval(timer);
    wordInput.disabled = true;
    
    const accuracy = totalKeystrokes > 0 
        ? Math.round((correctKeystrokes / totalKeystrokes) * 100) 
        : 0;
    
    const minutesPassed = (60 - timeLeft) / 60 || 1;
    const finalPPM = Math.round((correctKeystrokes / 5) / minutesPassed);

    document.getElementById('final-wpm').textContent = finalPPM;
    document.getElementById('final-accuracy').textContent = `${accuracy}%`;
    document.getElementById('keystrokes-stat').textContent = totalKeystrokes;
    document.querySelector('.detailed-stats .correct').textContent = correctKeystrokes;
    document.querySelector('.detailed-stats .incorrect').textContent = totalKeystrokes - correctKeystrokes;
    document.getElementById('correct-words-stat').textContent = correctWordsCount;
    document.getElementById('wrong-words-stat').textContent = incorrectWordsCount;
    
    resultsModal.classList.remove('hidden');
}

// Maintain focus on input
document.addEventListener('click', () => {
    if (resultsModal.classList.contains('hidden')) {
        wordInput.focus();
    }
});

wordInput.addEventListener('input', (e) => {
    if (!isStarted && wordInput.value.trim().length > 0) {
        startTimer();
    }
    
    const currentWord = activeWords[currentWordIndex];
    const typedValue = wordInput.value;
    const currentSpan = document.getElementById(`word-${currentWordIndex}`);
    
    if (currentWord.startsWith(typedValue)) {
        currentSpan.style.color = ''; // Reset to class default
        currentSpan.style.background = ''; // Reset to class default
        currentSpan.classList.remove('incorrect-typing');
    } else {
        currentSpan.style.background = 'rgba(248, 113, 113, 0.2)';
        currentSpan.classList.add('incorrect-typing');
    }
    
    if (isStarted && e.inputType !== 'deleteContentBackward') {
        totalKeystrokes++;
        updatePPM();
    }
});

wordInput.addEventListener('keydown', (e) => {
    // Tab to restart
    if (e.key === 'Tab') {
        e.preventDefault();
        initGame();
        return;
    }

    if (e.code === 'Space') {
        e.preventDefault();
        const typedValue = wordInput.value.trim();
        if (typedValue.length === 0) return;
        
        const currentWord = activeWords[currentWordIndex];
        const currentSpan = document.getElementById(`word-${currentWordIndex}`);
        
        if (typedValue === currentWord) {
            currentSpan.className = 'word correct';
            correctWordsCount++;
            correctKeystrokes += currentWord.length + 1;
        } else {
            currentSpan.className = 'word incorrect';
            incorrectWordsCount++;
        }
        
        totalKeystrokes++; 
        currentWordIndex++;
        wordInput.value = '';
        
        const nextSpan = document.getElementById(`word-${currentWordIndex}`);
        if (nextSpan) {
            nextSpan.classList.add('current');
            
            // Auto-scroll logic
            const containerTop = wordsDisplay.offsetTop;
            const spanTop = nextSpan.offsetTop;
            
            if (spanTop - wordsDisplay.scrollTop > 80) {
                wordsDisplay.scrollTo({
                    top: spanTop - 40,
                    behavior: 'smooth'
                });
            }
        } else {
            finishGame();
        }
    }
});

restartBtn.addEventListener('click', initGame);
modalRestartBtn.addEventListener('click', initGame);

// Initial start
initGame();
