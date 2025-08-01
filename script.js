class IndustrialTimeCalculator {
    constructor() {
        this.currentTab = 'to-normal';
        this.initializeElements();
        this.bindEvents();
        this.initializeCalculator();
    }

    initializeElements() {
        // Tab elements
        this.tabButtons = document.querySelectorAll('.tab-button');
        this.tabContents = document.querySelectorAll('.tab-content');
        
        // Input elements
        this.industrialInput = document.getElementById('industrialInput');
        this.hoursInput = document.getElementById('hoursInput');
        this.minutesInput = document.getElementById('minutesInput');
        
        // Result elements
        this.normalResult = document.getElementById('normalResult');
        this.industrialResult = document.getElementById('industrialResult');
        
        // Button elements
        this.calculateBtn = document.getElementById('calculateBtn');
        this.resetBtn = document.getElementById('resetBtn');
    }

    bindEvents() {
        // Tab switching
        this.tabButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });

        // Input events for real-time calculation
        this.industrialInput.addEventListener('input', () => {
            if (this.currentTab === 'to-normal') {
                this.debounce(() => this.calculateToNormal(), 300);
            }
        });

        this.hoursInput.addEventListener('input', () => {
            if (this.currentTab === 'to-industrial') {
                this.debounce(() => this.calculateToIndustrial(), 300);
            }
        });

        this.minutesInput.addEventListener('input', () => {
            if (this.currentTab === 'to-industrial') {
                this.debounce(() => this.calculateToIndustrial(), 300);
            }
        });

        // Enter key support
        document.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.calculate();
            }
        });

        // Button events
        this.calculateBtn.addEventListener('click', () => this.calculate());
        this.resetBtn.addEventListener('click', () => this.reset());

        // Input validation
        this.industrialInput.addEventListener('blur', () => this.validateIndustrialInput());
        this.hoursInput.addEventListener('blur', () => this.validateHoursInput());
        this.minutesInput.addEventListener('blur', () => this.validateMinutesInput());
    }

    initializeCalculator() {
        this.switchTab('to-normal');
        this.reset();
    }

    switchTab(tabName) {
        this.currentTab = tabName;
        
        // Update tab buttons
        this.tabButtons.forEach(button => {
            button.classList.toggle('active', button.dataset.tab === tabName);
        });
        
        // Update tab contents
        this.tabContents.forEach(content => {
            content.classList.toggle('active', content.id === tabName);
        });
        
        // Reset values when switching tabs
        this.reset();
        
        // Focus appropriate input
        setTimeout(() => {
            if (tabName === 'to-normal') {
                this.industrialInput.focus();
            } else {
                this.hoursInput.focus();
            }
        }, 100);
    }

    debounce(func, wait) {
        clearTimeout(this.debounceTimer);
        this.debounceTimer = setTimeout(func, wait);
    }

    calculate() {
        if (this.currentTab === 'to-normal') {
            this.calculateToNormal();
        } else {
            this.calculateToIndustrial();
        }
        
        this.animateCalculation();
    }

    calculateToNormal() {
        const industrialTime = parseFloat(this.industrialInput.value);
        
        if (isNaN(industrialTime) || industrialTime < 0) {
            this.updateNormalResult('--:--');
            return;
        }

        // Convert industrial time to normal time
        // 1 industrial hour = 60 normal minutes
        // Industrial time is in decimal format (e.g., 7.5 = 7 hours 30 minutes industrial)
        const totalIndustrialMinutes = industrialTime * 100; // Convert to industrial minutes
        const totalNormalMinutes = totalIndustrialMinutes * 0.6; // Convert to normal minutes (100 industrial min = 60 normal min)
        
        const hours = Math.floor(totalNormalMinutes / 60);
        const minutes = Math.round(totalNormalMinutes % 60);
        
        const formattedTime = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
        this.updateNormalResult(formattedTime);
    }

    calculateToIndustrial() {
        const hours = parseInt(this.hoursInput.value) || 0;
        const minutes = parseInt(this.minutesInput.value) || 0;
        
        if (hours < 0 || minutes < 0 || minutes > 59) {
            this.updateIndustrialResult('0.00');
            return;
        }

        // Convert normal time to industrial time
        const totalNormalMinutes = hours * 60 + minutes;
        const totalIndustrialMinutes = totalNormalMinutes / 0.6; // Convert to industrial minutes
        const industrialHours = totalIndustrialMinutes / 100; // Convert to industrial hours
        
        this.updateIndustrialResult(industrialHours.toFixed(2));
    }

    updateNormalResult(time) {
        const resultValue = this.normalResult.querySelector('.result-value');
        resultValue.textContent = time;
        
        // Add animation class
        resultValue.classList.remove('updated');
        setTimeout(() => resultValue.classList.add('updated'), 10);
    }

    updateIndustrialResult(time) {
        const resultValue = this.industrialResult.querySelector('.result-value');
        resultValue.textContent = time;
        
        // Add animation class
        resultValue.classList.remove('updated');
        setTimeout(() => resultValue.classList.add('updated'), 10);
    }

    reset() {
        // Clear all inputs
        this.industrialInput.value = '';
        this.hoursInput.value = '';
        this.minutesInput.value = '';
        
        // Reset results
        this.updateNormalResult('--:--');
        this.updateIndustrialResult('0.00');
        
        // Remove validation classes
        this.removeValidationClasses();
        
        // Focus appropriate input based on current tab
        if (this.currentTab === 'to-normal') {
            this.industrialInput.focus();
        } else {
            this.hoursInput.focus();
        }
    }

    validateIndustrialInput() {
        const value = parseFloat(this.industrialInput.value);
        const isValid = !isNaN(value) && value >= 0;
        
        this.toggleValidationClass(this.industrialInput, isValid);
        return isValid;
    }

    validateHoursInput() {
        const value = parseInt(this.hoursInput.value);
        const isValid = !isNaN(value) && value >= 0 && value <= 23;
        
        this.toggleValidationClass(this.hoursInput, isValid);
        return isValid;
    }

    validateMinutesInput() {
        const value = parseInt(this.minutesInput.value);
        const isValid = !isNaN(value) && value >= 0 && value <= 59;
        
        this.toggleValidationClass(this.minutesInput, isValid);
        return isValid;
    }

    toggleValidationClass(element, isValid) {
        element.classList.remove('is-valid', 'is-invalid');
        if (element.value !== '') {
            element.classList.add(isValid ? 'is-valid' : 'is-invalid');
        }
    }

    removeValidationClasses() {
        [this.industrialInput, this.hoursInput, this.minutesInput].forEach(input => {
            input.classList.remove('is-valid', 'is-invalid');
        });
    }

    animateCalculation() {
        // Add calculation animation to button
        this.calculateBtn.classList.add('calculating');
        
        setTimeout(() => {
            this.calculateBtn.classList.remove('calculating');
        }, 600);
    }

    // Utility methods for enhanced functionality
    formatIndustrialTime(decimalHours) {
        const hours = Math.floor(decimalHours);
        const minutes = Math.round((decimalHours - hours) * 100);
        return `${hours}.${minutes.toString().padStart(2, '0')}`;
    }

    parseTimeString(timeString) {
        const parts = timeString.split(':');
        return {
            hours: parseInt(parts[0]) || 0,
            minutes: parseInt(parts[1]) || 0
        };
    }

    // Export functionality for future enhancement
    exportCalculation() {
        const data = {
            timestamp: new Date().toISOString(),
            mode: this.currentTab,
            input: this.currentTab === 'to-normal' 
                ? this.industrialInput.value 
                : `${this.hoursInput.value}:${this.minutesInput.value}`,
            result: this.currentTab === 'to-normal'
                ? this.normalResult.querySelector('.result-value').textContent
                : this.industrialResult.querySelector('.result-value').textContent
        };
        
        return data;
    }
}

// Add CSS for validation states and animations
const additionalStyles = `
    .input-field.is-valid {
        border-color: #28a745;
        box-shadow: 0 0 0 0.2rem rgba(40, 167, 69, 0.25);
    }
    
    .input-field.is-invalid {
        border-color: #dc3545;
        box-shadow: 0 0 0 0.2rem rgba(220, 53, 69, 0.25);
    }
    
    .result-value.updated {
        animation: resultUpdate 0.6s ease-out;
    }
    
    @keyframes resultUpdate {
        0% { transform: scale(1); }
        50% { transform: scale(1.05); color: #4facfe; }
        100% { transform: scale(1); }
    }
    
    .btn-calculate.calculating {
        animation: calculatePulse 0.6s ease-in-out;
        pointer-events: none;
    }
    
    @keyframes calculatePulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(0.95); background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
    }
    
    /* Enhanced focus states */
    .input-field:focus {
        transform: translateY(-2px);
    }
    
    /* Loading state for buttons */
    .btn-calculate.calculating i::before {
        content: '\\f110';
        animation: spin 1s linear infinite;
    }
    
    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }
`;

// Inject additional styles
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);

// Initialize calculator when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.calculator = new IndustrialTimeCalculator();
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + R for reset
        if ((e.ctrlKey || e.metaKey) && e.key === 'r') {
            e.preventDefault();
            window.calculator.reset();
        }
        
        // Tab key to switch between tabs
        if (e.key === 'Tab' && e.shiftKey && e.ctrlKey) {
            e.preventDefault();
            const newTab = window.calculator.currentTab === 'to-normal' ? 'to-industrial' : 'to-normal';
            window.calculator.switchTab(newTab);
        }
    });
    
    // Add accessibility improvements
    const inputs = document.querySelectorAll('.input-field');
    inputs.forEach(input => {
        input.addEventListener('focus', () => {
            input.parentElement.classList.add('focused');
        });
        
        input.addEventListener('blur', () => {
            input.parentElement.classList.remove('focused');
        });
    });
});

// Export for potential module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = IndustrialTimeCalculator;
}