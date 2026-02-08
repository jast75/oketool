function initAirFryer() {
    let currentUnit = 'F';
    
    // Elements
    const ovenTempInput = document.getElementById('ovenTemp');
    const ovenTimeInput = document.getElementById('ovenTime');
    const btnFahrenheit = document.getElementById('btnFahrenheit');
    const btnCelsius = document.getElementById('btnCelsius');
    const tempUnitDisplay = document.getElementById('tempUnit');
    const resultTempDisplay = document.getElementById('resultTemp');
    const resultTempUnitDisplay = document.getElementById('resultTempUnit');
    const resultTimeDisplay = document.getElementById('resultTime');

    if (!ovenTempInput || !ovenTimeInput) return; // Guard clause

    function setUnit(unit) {
        currentUnit = unit;
        
        // Update button states
        btnFahrenheit.classList.toggle('active', unit === 'F');
        btnCelsius.classList.toggle('active', unit === 'C');
        
        // Update unit display
        tempUnitDisplay.textContent = `°${unit}`;
        resultTempUnitDisplay.textContent = `°${unit}`;
        
        // Recalculate
        calculate();
    }

    function calculate() {
        const ovenTemp = parseFloat(ovenTempInput.value);
        const ovenTime = parseFloat(ovenTimeInput.value);
        
        // Calculate temperature reduction
        if (!isNaN(ovenTemp) && ovenTemp > 0) {
            let reduction = currentUnit === 'F' ? 25 : 15;
            let airFryerTemp = Math.round(ovenTemp - reduction);
            resultTempDisplay.textContent = airFryerTemp;
        } else {
            resultTempDisplay.textContent = '---';
        }

        // Calculate time reduction (20% less)
        if (!isNaN(ovenTime) && ovenTime > 0) {
            let airFryerTime = Math.round(ovenTime * 0.8);
            resultTimeDisplay.textContent = airFryerTime;
        } else {
            resultTimeDisplay.textContent = '---';
        }
    }

    // Event Listeners
    if (btnFahrenheit) btnFahrenheit.addEventListener('click', () => setUnit('F'));
    if (btnCelsius) btnCelsius.addEventListener('click', () => setUnit('C'));
    
    if (ovenTempInput) ovenTempInput.addEventListener('input', calculate);
    if (ovenTimeInput) ovenTimeInput.addEventListener('input', calculate);

    // Initial focus
    ovenTempInput.focus();
}

// Run on load
// Verify if DOMContentLoaded is needed or if script is deferred. 
// Astro <script> tags are modules by default effectively deferred.
initAirFryer();
