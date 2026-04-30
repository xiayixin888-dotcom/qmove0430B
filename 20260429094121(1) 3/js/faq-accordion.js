/**
 * Qmove - FAQ Accordion Component
 * Expandable FAQ items with smooth animation
 */

document.addEventListener('DOMContentLoaded', function() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    if (faqItems.length === 0) return;
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');
        
        if (!question || !answer) return;
        
        // Set initial state
        answer.style.maxHeight = '0';
        answer.style.overflow = 'hidden';
        answer.style.transition = 'max-height 0.3s ease-out';
        
        question.addEventListener('click', function() {
            // Close other items
            faqItems.forEach(otherItem => {
                if (otherItem !== item) {
                    const otherAnswer = otherItem.querySelector('.faq-answer');
                    const otherIcon = otherItem.querySelector('.faq-icon');
                    const otherQuestion = otherItem.querySelector('.faq-question');
                    
                    if (otherAnswer) {
                        otherAnswer.style.maxHeight = '0';
                        otherAnswer.classList.remove('open');
                    }
                    if (otherIcon) {
                        otherIcon.textContent = '+';
                    }
                    if (otherQuestion) {
                        otherQuestion.classList.remove('active');
                    }
                }
            });
            
            // Toggle current item
            const isOpen = answer.classList.contains('open');
            const icon = item.querySelector('.faq-icon');
            
            if (isOpen) {
                // Close
                answer.style.maxHeight = '0';
                answer.classList.remove('open');
                if (icon) {
                    icon.textContent = '+';
                }
                question.classList.remove('active');
            } else {
                // Open
                answer.style.maxHeight = answer.scrollHeight + 'px';
                answer.classList.add('open');
                if (icon) {
                    icon.textContent = '−';
                }
                question.classList.add('active');
            }
        });
    });
    
    // Keyboard accessibility
    const faqQuestions = document.querySelectorAll('.faq-question');
    faqQuestions.forEach(question => {
        question.setAttribute('tabindex', '0');
        question.setAttribute('role', 'button');
        question.setAttribute('aria-expanded', 'false');
        
        question.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.click();
            }
        });
        
        // Update aria-expanded
        const observer = new MutationObserver(function(mutations) {
            mutations.forEach(function(mutation) {
                if (mutation.attributeName === 'class') {
                    const isOpen = mutation.target.classList.contains('active');
                    question.setAttribute('aria-expanded', isOpen);
                }
            });
        });
        
        observer.observe(question, { attributes: true });
    });
});
