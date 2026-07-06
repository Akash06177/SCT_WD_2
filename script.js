/* ========================================
   SKILLCRAFT CALCULATOR - JAVASCRIPT
   Complete Calculator Logic & Event Handling
   ======================================== */

// ========================================
// CALCULATOR CONSTANTS
// ========================================
const OPERATORS = {
    ADD: '+',
    SUBTRACT: '-',
    MULTIPLY: '*',
    DIVIDE: '/',
    PERCENT: '%'
};

const REGEX_PATTERNS = {
    DECIMAL: /\.$/,
    OPERATOR: /[\+\-\*\/]$/,
    EMPTY: /^$/,
    VALID_INPUT: /^[\d\.\+\-\*\/%]+$/
};

// ========================================
// CALCULATOR STATE
// ========================================
const calculatorState = {
    display: '',
    previousValue: '',
    operator: null,
    waitingForOperand: false,
    history: [],
    memory: 0,
    soundEnabled: true,
    isDarkMode: true
};

// ========================================
// DOM ELEMENTS
// ========================================
const domElements = {
    display: document.getElementById('display'),
    historyDisplay: document.getElementById('historyDisplay'),
    calculator: document.getElementById('calculator'),
    historyPanel: document.getElementById('historyPanel'),
    historyList: document.getElementById('historyList'),
    
    // Buttons
    buttons: {
        // Numbers
        0: document.getElementById('btn0'),
        1: document.getElementById('btn1'),
        2: document.getElementById('btn2'),
        3: document.getElementById('btn3'),
        4: document.getElementById('btn4'),
        5: document.getElementById('btn5'),
        6: document.getElementById('btn6'),
        7: document.getElementById('btn7'),
        8: document.getElementById('btn8'),
        9: document.getElementById('btn9'),
        
        // Operators
        add: document.getElementById('btnPlus'),
        subtract: document.getElementById('btnMinus'),
        multiply: document.getElementById('btnMultiply'),
        divide: document.getElementById('btnDivide'),
        
        // Functions
        decimal: document.getElementById('btnDecimal'),
        equals: document.getElementById('btnEquals'),
        ac: document.getElementById('btnAC'),
        del: document.getElementById('btnDel'),
        percent: document.getElementById('btnPercent'),
        sqrt: document.getElementById('btnSqrt'),
        square: document.getElementById('btnSquare'),
        reciprocal: document.getElementById('btnReciprocal'),
        toggleSign: document.getElementById('btnToggleSign'),
        
        // Memory
        mc: document.getElementById('btnMC'),
        mr: document.getElementById('btnMR'),
        mPlus: document.getElementById('btnMPlus'),
        mMinus: document.getElementById('btnMMinus'),
        
        // Controls
        copy: document.getElementById('btnCopy'),
        sound: document.getElementById('btnSound'),
        history: document.getElementById('btnHistory'),
        closeHistory: document.getElementById('btnCloseHistory'),
        clearHistory: document.getElementById('btnClearHistory'),
        theme: document.getElementById('themeBtn')
    }
};

// ========================================
// INITIALIZATION
// ========================================

/**
 * Initialize the calculator on page load
 */
function initCalculator() {
    addEventListeners();
    loadTheme();
    loadHistory();
    updateDisplay();
}

/**
 * Add all event listeners to calculator buttons
 */
function addEventListeners() {
    // Number buttons (0-9)
    for (let i = 0; i <= 9; i++) {
        if (domElements.buttons[i]) {
            domElements.buttons[i].addEventListener('click', () => handleNumberInput(i));
        }
    }

    // Operators
    domElements.buttons.add.addEventListener('click', () => handleOperator(OPERATORS.ADD));
    domElements.buttons.subtract.addEventListener('click', () => handleOperator(OPERATORS.SUBTRACT));
    domElements.buttons.multiply.addEventListener('click', () => handleOperator(OPERATORS.MULTIPLY));
    domElements.buttons.divide.addEventListener('click', () => handleOperator(OPERATORS.DIVIDE));

    // Functions
    domElements.buttons.decimal.addEventListener('click', handleDecimal);
    domElements.buttons.equals.addEventListener('click', handleEquals);
    domElements.buttons.ac.addEventListener('click', handleAllClear);
    domElements.buttons.del.addEventListener('click', handleDelete);
    domElements.buttons.percent.addEventListener('click', handlePercent);
    domElements.buttons.sqrt.addEventListener('click', handleSquareRoot);
    domElements.buttons.square.addEventListener('click', handleSquare);
    domElements.buttons.reciprocal.addEventListener('click', handleReciprocal);
    domElements.buttons.toggleSign.addEventListener('click', handleToggleSign);

    // Memory buttons
    domElements.buttons.mc.addEventListener('click', handleMemoryClear);
    domElements.buttons.mr.addEventListener('click', handleMemoryRecall);
    domElements.buttons.mPlus.addEventListener('click', handleMemoryAdd);
    domElements.buttons.mMinus.addEventListener('click', handleMemorySubtract);

    // Control buttons
    domElements.buttons.copy.addEventListener('click', handleCopyResult);
    domElements.buttons.sound.addEventListener('click', handleSoundToggle);
    domElements.buttons.history.addEventListener('click', toggleHistoryPanel);
    domElements.buttons.closeHistory.addEventListener('click', closeHistoryPanel);
    domElements.buttons.clearHistory.addEventListener('click', handleClearHistory);
    domElements.buttons.theme.addEventListener('click', toggleTheme);

    // History panel interaction
    domElements.historyList.addEventListener('click', handleHistoryItemClick);

    // Keyboard events
    document.addEventListener('keydown', handleKeyboardInput);
}

// ========================================
// INPUT HANDLING FUNCTIONS
// ========================================

/**
 * Handle number input from buttons or keyboard
 * @param {number} num - The number to input
 */
function handleNumberInput(num) {
    playSound();
    
    if (calculatorState.waitingForOperand) {
        calculatorState.display = String(num);
        calculatorState.waitingForOperand = false;
    } else {
        // Prevent leading zeros
        if (calculatorState.display === '0') {
            calculatorState.display = String(num);
        } else {
            calculatorState.display += String(num);
        }
    }

    updateDisplay();
}

/**
 * Handle decimal point input
 */
function handleDecimal() {
    playSound();

    // Prevent multiple decimal points in one number
    if (calculatorState.waitingForOperand) {
        calculatorState.display = '0.';
        calculatorState.waitingForOperand = false;
    } else if (!calculatorState.display.includes('.')) {
        calculatorState.display += '.';
    }

    updateDisplay();
}

/**
 * Handle operator input
 * @param {string} operator - The operator (+, -, *, /)
 */
function handleOperator(operator) {
    playSound();
    
    if (calculatorState.display === '') return;

    // If there's a previous operation, calculate it first
    if (calculatorState.operator && !calculatorState.waitingForOperand) {
        calculate();
    }

    calculatorState.previousValue = calculatorState.display;
    calculatorState.operator = operator;
    calculatorState.waitingForOperand = true;

    updateHistoryDisplay();
}

/**
 * Handle equals button
 */
function handleEquals() {
    playSound();

    if (!calculatorState.operator || calculatorState.display === '') {
        return;
    }

    calculate();
}

/**
 * Calculate the result
 */
function calculate() {
    const prev = parseFloat(calculatorState.previousValue);
    const current = parseFloat(calculatorState.display);
    const operator = calculatorState.operator;

    if (isNaN(prev) || isNaN(current)) {
        showError();
        return;
    }

    let result;

    try {
        switch (operator) {
            case OPERATORS.ADD:
                result = prev + current;
                break;
            case OPERATORS.SUBTRACT:
                result = prev - current;
                break;
            case OPERATORS.MULTIPLY:
                result = prev * current;
                break;
            case OPERATORS.DIVIDE:
                if (current === 0) {
                    showError('Cannot divide by zero');
                    return;
                }
                result = prev / current;
                break;
            case OPERATORS.PERCENT:
                result = (prev * current) / 100;
                break;
            default:
                return;
        }

        // Round to avoid floating point errors
        result = Math.round(result * 100000000) / 100000000;

        // Store in history
        addToHistory(
            `${calculatorState.previousValue} ${operator} ${calculatorState.display}`,
            result
        );

        calculatorState.display = String(result);
        calculatorState.previousValue = '';
        calculatorState.operator = null;
        calculatorState.waitingForOperand = true;

        updateDisplay();
    } catch (error) {
        showError();
    }
}

/**
 * Handle delete/backspace
 */
function handleDelete() {
    playSound();

    if (calculatorState.display === '') return;

    calculatorState.display = calculatorState.display.slice(0, -1);
    updateDisplay();
}

/**
 * Handle all clear
 */
function handleAllClear() {
    playSound();

    calculatorState.display = '';
    calculatorState.previousValue = '';
    calculatorState.operator = null;
    calculatorState.waitingForOperand = false;

    updateDisplay();
}

/**
 * Handle percentage calculation
 */
function handlePercent() {
    playSound();

    if (calculatorState.display === '') return;

    let value = parseFloat(calculatorState.display);

    if (calculatorState.operator && calculatorState.previousValue) {
        // Percentage of the first value
        value = (parseFloat(calculatorState.previousValue) * value) / 100;
    } else {
        // Convert to percentage (divide by 100)
        value = value / 100;
    }

    calculatorState.display = String(value);
    updateDisplay();
}

/**
 * Handle square root
 */
function handleSquareRoot() {
    playSound();

    if (calculatorState.display === '') return;

    let value = parseFloat(calculatorState.display);

    if (value < 0) {
        showError('Cannot calculate square root of negative number');
        return;
    }

    value = Math.sqrt(value);
    value = Math.round(value * 100000000) / 100000000;

    calculatorState.display = String(value);
    addToHistory(`√(${calculatorState.previousValue || calculatorState.display})`, value);
    updateDisplay();
}

/**
 * Handle square (x²)
 */
function handleSquare() {
    playSound();

    if (calculatorState.display === '') return;

    let value = parseFloat(calculatorState.display);
    value = Math.pow(value, 2);
    value = Math.round(value * 100000000) / 100000000;

    calculatorState.display = String(value);
    addToHistory(`${calculatorState.previousValue || value}²`, value);
    updateDisplay();
}

/**
 * Handle reciprocal (1/x)
 */
function handleReciprocal() {
    playSound();

    if (calculatorState.display === '') return;

    let value = parseFloat(calculatorState.display);

    if (value === 0) {
        showError('Cannot divide by zero');
        return;
    }

    value = 1 / value;
    value = Math.round(value * 100000000) / 100000000;

    calculatorState.display = String(value);
    addToHistory(`1/${value}`, value);
    updateDisplay();
}

/**
 * Handle sign toggle (+/-)
 */
function handleToggleSign() {
    playSound();

    if (calculatorState.display === '' || calculatorState.display === '0') return;

    let value = parseFloat(calculatorState.display);
    value = -value;

    calculatorState.display = String(value);
    updateDisplay();
}

// ========================================
// MEMORY FUNCTIONS
// ========================================

/**
 * Memory Clear - Set memory to 0
 */
function handleMemoryClear() {
    playSound();
    calculatorState.memory = 0;
}

/**
 * Memory Recall - Display memory value
 */
function handleMemoryRecall() {
    playSound();
    
    if (calculatorState.memory !== 0) {
        calculatorState.display = String(calculatorState.memory);
        calculatorState.waitingForOperand = true;
        updateDisplay();
    }
}

/**
 * Memory Add - Add current display to memory
 */
function handleMemoryAdd() {
    playSound();

    if (calculatorState.display !== '') {
        calculatorState.memory += parseFloat(calculatorState.display);
    }
}

/**
 * Memory Subtract - Subtract current display from memory
 */
function handleMemorySubtract() {
    playSound();

    if (calculatorState.display !== '') {
        calculatorState.memory -= parseFloat(calculatorState.display);
    }
}

// ========================================
// UTILITY FUNCTIONS
// ========================================

/**
 * Update the display screen
 */
function updateDisplay() {
    const displayValue = calculatorState.display || '0';
    domElements.display.value = displayValue;
}

/**
 * Update history display (expression being calculated)
 */
function updateHistoryDisplay() {
    if (calculatorState.operator) {
        domElements.historyDisplay.textContent = 
            `${calculatorState.previousValue} ${calculatorState.operator}`;
    } else {
        domElements.historyDisplay.textContent = '';
    }
}

/**
 * Show error message
 * @param {string} message - Error message to display
 */
function showError(message = 'Error') {
    playSound('error');
    calculatorState.display = message;
    updateDisplay();
    
    // Reset calculator state after 2 seconds
    setTimeout(() => {
        calculatorState.display = '';
        calculatorState.previousValue = '';
        calculatorState.operator = null;
        calculatorState.waitingForOperand = false;
        updateDisplay();
    }, 2000);
}

/**
 * Add calculation to history
 * @param {string} expression - The calculation expression
 * @param {number} result - The result of the calculation
 */
function addToHistory(expression, result) {
    const historyItem = {
        expression,
        result,
        timestamp: new Date().toLocaleTimeString()
    };

    calculatorState.history.unshift(historyItem);

    // Keep only last 50 items
    if (calculatorState.history.length > 50) {
        calculatorState.history.pop();
    }

    saveHistory();
    renderHistory();
}

/**
 * Render history items in the history panel
 */
function renderHistory() {
    if (calculatorState.history.length === 0) {
        domElements.historyList.innerHTML = '<p class="empty-history">No calculations yet</p>';
        return;
    }

    domElements.historyList.innerHTML = calculatorState.history
        .map((item, index) => `
            <div class="history-item" data-index="${index}">
                <div class="history-expression">${escapeHtml(item.expression)}</div>
                <div class="history-result">= ${escapeHtml(String(item.result))}</div>
            </div>
        `)
        .join('');
}

/**
 * Handle clicking on a history item
 * @param {Event} event - Click event
 */
function handleHistoryItemClick(event) {
    const historyItem = event.target.closest('.history-item');
    if (!historyItem) return;

    const index = parseInt(historyItem.dataset.index);
    const item = calculatorState.history[index];

    if (item) {
        calculatorState.display = String(item.result);
        calculatorState.waitingForOperand = true;
        updateDisplay();
        playSound();
    }
}

/**
 * Handle clear history
 */
function handleClearHistory() {
    playSound();
    calculatorState.history = [];
    saveHistory();
    renderHistory();
}

/**
 * Toggle history panel
 */
function toggleHistoryPanel() {
    playSound();
    domElements.historyPanel.classList.toggle('open');
}

/**
 * Close history panel
 */
function closeHistoryPanel() {
    playSound();
    domElements.historyPanel.classList.remove('open');
}

/**
 * Handle copy result
 */
function handleCopyResult() {
    if (calculatorState.display === '' || calculatorState.display === '0') return;

    navigator.clipboard.writeText(calculatorState.display).then(() => {
        playSound();
        
        // Visual feedback
        const originalText = domElements.buttons.copy.textContent;
        domElements.buttons.copy.textContent = '✓ Copied';
        
        setTimeout(() => {
            domElements.buttons.copy.textContent = originalText;
        }, 2000);
    }).catch(err => {
        console.error('Failed to copy:', err);
    });
}

/**
 * Handle sound toggle
 */
function handleSoundToggle() {
    calculatorState.soundEnabled = !calculatorState.soundEnabled;
    domElements.buttons.sound.style.opacity = calculatorState.soundEnabled ? '1' : '0.5';
}

/**
 * Play sound effect
 * @param {string} type - Type of sound (default or error)
 */
function playSound(type = 'default') {
    if (!calculatorState.soundEnabled) return;

    // Create simple beep sounds using Web Audio API
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const now = audioContext.currentTime;

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    if (type === 'error') {
        oscillator.frequency.value = 300;
        gainNode.gain.setValueAtTime(0.1, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        oscillator.start(now);
        oscillator.stop(now + 0.2);
    } else {
        oscillator.frequency.value = 800;
        gainNode.gain.setValueAtTime(0.1, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        oscillator.start(now);
        oscillator.stop(now + 0.1);
    }
}

/**
 * Escape HTML special characters
 * @param {string} text - Text to escape
 * @returns {string} - Escaped text
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ========================================
// KEYBOARD SUPPORT
// ========================================

/**
 * Handle keyboard input
 * @param {KeyboardEvent} event - Keyboard event
 */
function handleKeyboardInput(event) {
    const key = event.key;

    // Prevent default behavior for specific keys
    if (['/', '*', '-', '+'].includes(key)) {
        event.preventDefault();
    }

    // Number keys
    if (/^\d$/.test(key)) {
        handleNumberInput(parseInt(key));
    }
    // Decimal point
    else if (key === '.' || key === ',') {
        event.preventDefault();
        handleDecimal();
    }
    // Operators
    else if (key === '+') {
        handleOperator(OPERATORS.ADD);
    }
    else if (key === '-') {
        handleOperator(OPERATORS.SUBTRACT);
    }
    else if (key === '*') {
        handleOperator(OPERATORS.MULTIPLY);
    }
    else if (key === '/') {
        handleOperator(OPERATORS.DIVIDE);
    }
    else if (key === '%') {
        handlePercent();
    }
    // Calculate
    else if (key === 'Enter' || key === '=') {
        event.preventDefault();
        handleEquals();
    }
    // Delete
    else if (key === 'Backspace') {
        event.preventDefault();
        handleDelete();
    }
    // Clear
    else if (key === 'Escape') {
        event.preventDefault();
        handleAllClear();
    }
    else if (key === 'Delete') {
        event.preventDefault();
        handleAllClear();
    }
}

// ========================================
// THEME MANAGEMENT
// ========================================

/**
 * Toggle between dark and light theme
 */
function toggleTheme() {
    playSound();
    calculatorState.isDarkMode = !calculatorState.isDarkMode;
    applyTheme();
    saveTheme();
}

/**
 * Apply theme
 */
function applyTheme() {
    const body = document.body;
    
    if (calculatorState.isDarkMode) {
        body.classList.add('dark-mode');
        body.classList.remove('light-mode');
        domElements.buttons.theme.textContent = '🌙';
    } else {
        body.classList.add('light-mode');
        body.classList.remove('dark-mode');
        domElements.buttons.theme.textContent = '☀️';
    }
}

/**
 * Load theme from localStorage
 */
function loadTheme() {
    const savedTheme = localStorage.getItem('calculatorTheme');
    if (savedTheme) {
        calculatorState.isDarkMode = savedTheme === 'dark';
    }
    applyTheme();
}

/**
 * Save theme to localStorage
 */
function saveTheme() {
    localStorage.setItem('calculatorTheme', calculatorState.isDarkMode ? 'dark' : 'light');
}

// ========================================
// HISTORY PERSISTENCE
// ========================================

/**
 * Save history to localStorage
 */
function saveHistory() {
    localStorage.setItem('calculatorHistory', JSON.stringify(calculatorState.history));
}

/**
 * Load history from localStorage
 */
function loadHistory() {
    const savedHistory = localStorage.getItem('calculatorHistory');
    if (savedHistory) {
        try {
            calculatorState.history = JSON.parse(savedHistory);
            renderHistory();
        } catch (error) {
            console.error('Failed to load history:', error);
            calculatorState.history = [];
        }
    }
}

// ========================================
// INITIALIZATION
// ========================================

// Start calculator when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCalculator);
} else {
    initCalculator();
}
