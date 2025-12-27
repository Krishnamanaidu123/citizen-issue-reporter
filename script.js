// Area data for cities (Andhra Pradesh focused)
const areaData = {
    'Visakhapatnam': ['MVP Colony', 'Seethammadhara', 'Madhurawada', 'Gajuwaka', 'Steel Plant', 'Simhachalam'],
    'Vijayawada': ['Gandhi Nagar', 'Governorpet', 'Patamata', 'Ajit Singh Nagar', 'Benz Circle'],
    'Guntur': ['Bro-dipet', 'Lakshmipuram', 'Kothapet', 'Patel Nagar', 'Railpet'],
    'Rajahmundry': ['Gandhipuram', 'Divis Nagar', 'Kakani Nagar', 'Thagarapuvalasa', 'Morampudi Junction'],
    'Kakinada': ['Sarpavaram', 'Ramanayyapeta', 'Godavari', 'Clocks Tower', 'Cinema Road']
};

// Issue type descriptions
const issueDescriptions = {
    pothole: 'Road potholes damaging vehicles',
    streetlight: 'Non-functional street lighting',
    drainage: 'Blocked drainage/waterlogging',
    waste: 'Garbage accumulation',
    water: 'Water supply disruptions',
    other: 'Other infrastructure issue'
};

let currentStep = 1;

// Initialize form
document.addEventListener('DOMContentLoaded', function() {
    setupCityListener();
    setupIssueListener();
});

// City selection listener
function setupCityListener() {
    document.getElementById('city').addEventListener('change', function() {
        const city = this.value;
        const areaSelect = document.getElementById('area');
        
        areaSelect.innerHTML = '<option value="">Select Area</option>';
        
        if (city && areaData[city]) {
            areaData[city].forEach(area => {
                const option = document.createElement('option');
                option.value = area;
                option.textContent = area;
                areaSelect.appendChild(option);
            });
        }
    });
}

// Issue category listener
function setupIssueListener() {
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        card.addEventListener('click', function() {
            const input = this.querySelector('input');
            input.checked = true;
            
            // Update description placeholder
            const description = document.getElementById('description');
            const issueType = input.value;
            description.placeholder = `Describe the ${issueType} issue... (e.g., location, severity, duration)`;
        });
    });
}

// Step navigation
function nextStep(step) {
    if (validateStep(currentStep)) {
        document.querySelector(`.form-step[data-step="${currentStep}"]`).classList.remove('active');
        document.querySelector(`.progress-step[data-step="${currentStep}"]`).classList.remove('active');
        
        currentStep = step;
        document.querySelector(`.form-step[data-step="${step}"]`).classList.add('active');
        document.querySelector(`.progress-step[data-step="${step}"]`).classList.add('active');
        
        if (step === 3) updateReviewSummary();
    }
}

function prevStep(step) {
    document.querySelector(`.form-step[data-step="${currentStep}"]`).classList.remove('active');
    document.querySelector(`.progress-step[data-step="${currentStep}"]`).classList.remove('active');
    
    currentStep = step;
    document.querySelector(`.form-step[data-step="${step}"]`).classList.add('active');
    document.querySelector(`.progress-step[data-step="${step}"]`).classList.add('active');
    
    if (step === 2) updateReviewSummary();
}

// Step validation
function validateStep(step) {
    const form = document.getElementById('issueForm');
    const stepElement = document.querySelector(`.form-step[data-step="${step}"]`);
    
    const inputs = stepElement.querySelectorAll('[required]');
    let isValid = true;
    
    inputs.forEach(input => {
        if (!input.value.trim()) {
            isValid = false;
            input.style.borderColor = '#e74c3c';
        } else {
            input.style.borderColor = '#e1e8ed';
        }
    });
    
    if (!isValid) {
        showNotification('Please fill all required fields', 'error');
    }
    
    return isValid;
}

// Update review summary
function updateReviewSummary() {
    const city = document.getElementById('city').value;
    const area = document.getElementById('area').value;
    const street = document.getElementById('street').value;
    const issueType = document.querySelector('input[name="issueType"]:checked')?.value;
    const description = document.getElementById('description').value;
    const urgency = document.getElementById('urgency').value;
    
    document.getElementById('reviewLocation').textContent = 
        `${city}, ${area}, ${street}` || '-';
    document.getElementById('reviewIssue').textContent = 
        issueDescriptions[issueType] || '-';
    document.getElementById('reviewDesc').textContent = 
        description.substring(0, 100) + (description.length > 100 ? '...' : '') || '-';
    document.getElementById('reviewUrgency').textContent = 
        urgency.charAt(0).toUpperCase() + urgency.slice(1) || '-';
}

// Form submission
document.getElementById('issueForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    if (validateStep(3)) {
        submitIssue();
    }
});

function submitIssue() {
    // Generate unique reference ID
    const refId = generateRefId();
    const submitDate = new Date().toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    // Store issue locally (simulating database)
    const issueData = {
        id: refId,
        city: document.getElementById('city').value,
        area: document.getElementById('area').value,
        street: document.getElementById('street').value,
        issueType: document.querySelector('input[name="issueType"]:checked').value,
        description: document.getElementById('description').value,
        urgency: document.getElementById('urgency').value,
        email: document.getElementById('email').value,
        timestamp: new Date().toISOString()
    };
    
    // Store in localStorage (MVP database)
    let issues = JSON.parse(localStorage.getItem('citizenIssues') || '[]');
    issues.unshift(issueData);
    localStorage.setItem('citizenIssues', JSON.stringify(issues));
    
    // Show success modal
    document.getElementById('generatedRefId').textContent = refId;
    document.getElementById('submitDate').textContent = submitDate;
    document.getElementById('successModal').classList.add('active');
    
    // Simulate email sending
    simulateEmail(refId, issueData.email);
    
    // Log for evidence
    console.log('Issue submitted:', issueData);
}

function generateRefId() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let refId = 'CIR-';
    for (let i = 0; i < 8; i++) {
        refId += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return refId;
}

function simulateEmail(refId, email) {
    // In production, integrate with EmailJS or SMTP service
    console.log(`✅ Email sent to ${email} with Reference ID: ${refId}`);
    
    // EmailJS integration (uncomment and configure for production)
    /*
    emailjs.send('YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID', {
        to_email: email,
        ref_id: refId,
        issue_city: document.getElementById('city').value,
        message: document.getElementById('description').value
    }).then(() => {
        console.log('Email sent successfully!');
    });
    */
}

function resetForm() {
    document.getElementById('issueForm').reset();
    document.getElementById('successModal').classList.remove('active');
    currentStep = 1;
    
    // Reset UI
    document.querySelector('.form-step.active').classList.remove('active');
    document.querySelectorAll('.progress-step.active').forEach(step => step.classList.remove('active'));
    document.querySelector('.form-step[data-step="1"]').classList.add('active');
    document.querySelector('.progress-step[data-step="1"]').classList.add('active');
    
    document.getElementById('area').innerHTML = '<option value="">Select Area</option>';
}

function showNotification(message, type = 'success') {
    // Simple notification (can be enhanced)
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'error' ? '#e74c3c' : '#27ae60'};
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        z-index: 1001;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 4000);
}
