document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('validatorForm');
    const makeInput = document.getElementById('carMake');
    const modelInput = document.getElementById('carModel');
    const makeError = document.getElementById('makeError');
    const modelError = document.getElementById('modelError');
    const loadingIndicator = document.getElementById('loadingIndicator');
    const resultMessage = document.getElementById('resultMessage');
    const submitBtn = document.getElementById('submitBtn');

    // MOCK API ENDPOINT (Replace with real URL when Amit Sharma provides it)
    const API_ENDPOINT = 'https://api.mocky.io/v3/car-validator-placeholder'; 

    // Helper: Sanitize inputs against XSS Attacks
    function sanitizeInput(str) {
        const temp = document.createElement('div');
        temp.textContent = str;
        return temp.innerHTML;
    }

    // Validation UI Helper
    function setInvalid(inputElement, errorElement, message) {
        inputElement.classList.add('invalid');
        errorElement.textContent = message;
        inputElement.setAttribute('aria-invalid', 'true');
    }

    function clearValidation(inputElement, errorElement) {
        inputElement.classList.remove('invalid');
        errorElement.textContent = '';
        inputElement.removeAttribute('aria-invalid');
    }

    // Simulated Fetch Request to handle "Unhappy Paths" & CORS safely
    async function validateVehicleData(make, model) {
        // Show loading indicator for slow 3G connections
        loadingIndicator.classList.remove('hidden');
        resultMessage.classList.add('hidden');
        submitBtn.disabled = true;

        try {
            // Native Fetch implementation with async/await
            // Note: In real setup, uncomment below line to test actual endpoint:
            // const response = await fetch(`${API_ENDPOINT}?make=${make}&model=${model}`, { method: 'GET', mode: 'cors' });
            
            // Simulating API Latency Network Lag (1.5 seconds)
            await new Promise(resolve => setTimeout(resolve, 1500));

            // Simulating a standard vehicle database JSON response locally for validation logic
            const mockDb = {
                toyota: ['camry', 'corolla', 'rav4'],
                honda: ['civic', 'accord', 'cr-v'],
                ford: ['mustang', 'f-150', 'explorer']
            };

            const cleanMake = make.toLowerCase();
            const cleanModel = model.toLowerCase();

            if (mockDb[cleanMake] && mockDb[cleanMake].includes(cleanModel)) {
                return { found: true, message: `Success: Verified ${make} ${model} is a matching entry.` };
            } else {
                return { found: false, message: 'No data found. This Make/Model pair does not exist in the system.' };
            }

        } catch (error) {
            return { found: false, message: 'Network error or bad connection. Please try again.' };
        } finally {
            loadingIndicator.classList.add('hidden');
            submitBtn.disabled = false;
        }
    }

    // Form Submit Event Handler
    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        
        // 1. Reset visual status
        clearValidation(makeInput, makeError);
        clearValidation(modelInput, modelError);
        let hasError = false;

        // 2. Validate Inputs & Prevent Submission if Empty/Malformed
        if (!makeInput.value.trim()) {
            setInvalid(makeInput, makeError, 'Vehicle Make is required.');
            hasError = true;
        }
        if (!modelInput.value.trim()) {
            setInvalid(modelInput, modelError, 'Vehicle Model is required.');
            hasError = true;
        }

        if (hasError) return;

        // 3. XSS Sanitization
        const sanitizedMake = sanitizeInput(makeInput.value.trim());
        const sanitizedModel = sanitizeInput(modelInput.value.trim());

        // 4. Async Data Fetching Execution
        const result = await validateVehicleData(sanitizedMake, sanitizedModel);

        // 5. Render Output UI (Empty State Handling vs Success State)
        resultMessage.classList.remove('hidden');
        resultMessage.textContent = result.message;
        
        if (result.found) {
            resultMessage.className = 'result-message success';
            
            // 6. Non-Functional Requirement: Telemetry Simulation Log
            console.log(`[Analytics] User interacted with Car Make/Model Validator: Successfully validated ${sanitizedMake} ${sanitizedModel}`);
        } else {
            resultMessage.className = 'result-message empty';
        }
    });
});