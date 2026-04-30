/**
 * Qmove - Price Calculator JavaScript
 * Multi-step form with price calculation
 */

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('priceCalculator');
    if (!form) return;
    
    const steps = document.querySelectorAll('.step-content');
    const stepIndicators = document.querySelectorAll('.steps-indicator .step');
    const progressFill = document.querySelector('.progress-fill');
    const resultSection = document.getElementById('resultSection');
    
    let currentStep = 1;
    const totalSteps = 4;
    
    // Price base rates (in TL)
    const baseRates = {
        'evden-eve': { small: 800, medium: 1500, large: 3000, full: 6000 },
        'sehir-ici': { small: 300, medium: 600, large: 1200, full: 2500 },
        'sehirler-arasi': { small: 800, medium: 1500, large: 3000, full: 6000 },
        'parca-yuk': { small: 200, medium: 450, large: 800, full: 1500 },
        'ofis': { small: 1000, medium: 2000, large: 4000, full: 8000 },
        'kurye': { small: 100, medium: 250, large: 500, full: 1000 }
    };
    
    // Extra service prices
    const extraPrices = {
        'packing': 300,
        'assembly': 200,
        'storage': 150,
        'insurance': 100
    };
    
    // Initialize
    updateStepDisplay();
    
    // Next step buttons
    const nextButtons = document.querySelectorAll('.next-step');
    nextButtons.forEach(button => {
        button.addEventListener('click', function() {
            if (validateCurrentStep()) {
                currentStep++;
                updateStepDisplay();
            }
        });
    });
    
    // Previous step buttons
    const prevButtons = document.querySelectorAll('.prev-step');
    prevButtons.forEach(button => {
        button.addEventListener('click', function() {
            currentStep--;
            updateStepDisplay();
        });
    });
    
    // Distance slider
    const distanceSlider = document.getElementById('distance');
    const distanceValue = document.getElementById('distanceValue');
    if (distanceSlider && distanceValue) {
        distanceSlider.addEventListener('input', function() {
            distanceValue.textContent = this.value;
        });
    }
    
    // Form submission
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        calculatePrice();
    });
    
    // Recalculate button
    const recalculateBtn = document.getElementById('recalculate');
    if (recalculateBtn) {
        recalculateBtn.addEventListener('click', function() {
            resultSection.classList.remove('show');
            document.querySelector('.calculator-form').style.display = 'block';
            currentStep = 1;
            updateStepDisplay();
        });
    });
    
    function updateStepDisplay() {
        // Update step content
        steps.forEach(step => {
            const stepNum = parseInt(step.dataset.step);
            if (stepNum === currentStep) {
                step.classList.add('active');
            } else {
                step.classList.remove('active');
            }
        });
        
        // Update step indicators
        stepIndicators.forEach((indicator, index) => {
            const stepNum = index + 1;
            if (stepNum === currentStep) {
                indicator.classList.add('active');
            } else if (stepNum < currentStep) {
                indicator.classList.add('completed');
                indicator.classList.remove('active');
            } else {
                indicator.classList.remove('active', 'completed');
            }
        });
        
        // Update progress bar
        const progress = (currentStep / totalSteps) * 100;
        if (progressFill) {
            progressFill.style.width = progress + '%';
        }
    }
    
    function validateCurrentStep() {
        const currentStepElement = document.querySelector(`.step-content[data-step="${currentStep}"]`);
        if (!currentStepElement) return false;
        
        let isValid = true;
        
        if (currentStep === 1) {
            const serviceType = document.querySelector('input[name="serviceType"]:checked');
            if (!serviceType) {
                alert('Lütfen bir hizmet türü seçin.');
                isValid = false;
            }
        } else if (currentStep === 2) {
            const fromCity = document.getElementById('fromCity');
            const toCity = document.getElementById('toCity');
            if (fromCity && !fromCity.value) {
                alert('Lütfen nereden şehrini seçin.');
                isValid = false;
            }
            if (toCity && !toCity.value) {
                alert('Lütfen nereye şehrini seçin.');
                isValid = false;
            }
        } else if (currentStep === 3) {
            const cargoType = document.querySelector('input[name="cargoType"]:checked');
            const cargoSize = document.querySelector('input[name="cargoSize"]:checked');
            if (!cargoType) {
                alert('Lütfen eşya türü seçin.');
                isValid = false;
            }
            if (!cargoSize) {
                alert('Lütfen eşya büyüklüğü seçin.');
                isValid = false;
            }
        }
        
        return isValid;
    }
    
    function calculatePrice() {
        // Get form values
        const serviceType = document.querySelector('input[name="serviceType"]:checked');
        const cargoSize = document.querySelector('input[name="cargoSize"]:checked');
        const distance = document.getElementById('distance');
        const extras = document.querySelectorAll('.extra-services input:checked');
        
        if (!serviceType || !cargoSize) {
            alert('Lütfen tüm alanları doldurun.');
            return;
        }
        
        // Calculate base price
        let basePrice = 0;
        const service = serviceType.value;
        const size = cargoSize.value;
        
        // Map size to price key
        const sizeMap = {
            'kucuk': 'small',
            'orta': 'medium',
            'buyuk': 'large',
            'ev': 'full'
        };
        
        const priceKey = sizeMap[size] || 'small';
        basePrice = baseRates[service] ? baseRates[service][priceKey] : 500;
        
        // Distance factor
        let distanceFactor = 1;
        if (distance) {
            const dist = parseInt(distance.value);
            if (dist > 100) {
                distanceFactor = 1 + (dist - 100) * 0.005;
            }
        }
        
        // Calculate extra services
        let extrasTotal = 0;
        let extrasList = [];
        
        extras.forEach(extra => {
            const price = extraPrices[extra.value] || 0;
            extrasTotal += price;
            const label = extra.parentElement.querySelector('label').textContent;
            extrasList.push(label);
        });
        
        // Final price
        const finalPrice = Math.round(basePrice * distanceFactor + extrasTotal);
        
        // Display result
        displayResult(finalPrice, serviceType, cargoSize, distance, extrasList);
    }
    
    function displayResult(price, service, cargo, distance, extras) {
        // Hide form, show result
        document.querySelector('.calculator-form').style.display = 'none';
        resultSection.classList.add('show');
        
        // Update price display
        document.getElementById('resultPrice').textContent = price.toLocaleString();
        
        // Update details
        const serviceNames = {
            'evden-eve': 'Evden Eve Nakliyat',
            'sehir-ici': 'Şehir İçi Nakliyat',
            'sehirler-arasi': 'Şehirler Arası Nakliyat',
            'parca-yuk': 'Parsiyel Yük',
            'ofis': 'Ofis Taşıma',
            'kurye': 'Kurye / Ekspres'
        };
        
        const cargoNames = {
            'kucuk': 'Küçük (1-5 Koli)',
            'orta': 'Orta (1 Oda)',
            'buyuk': 'Büyük (2-3 Oda)',
            'ev': 'Tam Ev'
        };
        
        document.getElementById('resultService').textContent = serviceNames[service.value] || '-';
        document.getElementById('resultCargo').textContent = cargoNames[cargo.value] || '-';
        
        const fromCity = document.getElementById('fromCity');
        const toCity = document.getElementById('toCity');
        if (fromCity && toCity) {
            document.getElementById('resultRoute').textContent = `${fromCity.options[fromCity.selectedIndex].text} → ${toCity.options[toCity.selectedIndex].text}`;
        }
        
        if (distance) {
            document.getElementById('resultDistance').textContent = `${distance.value} km`;
        }
        
        const moveDate = document.getElementById('moveDate');
        if (moveDate) {
            document.getElementById('resultDate').textContent = moveDate.value || '-';
        }
        
        document.getElementById('resultExtras').textContent = extras.length > 0 ? extras.join(', ') : 'Yok';
        
        // Scroll to result
        resultSection.scrollIntoView({ behavior: 'smooth' });
    }
});
