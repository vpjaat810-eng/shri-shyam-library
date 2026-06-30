/* ==========================================================================
   ⚙️ ARCHITECTURE CLIENT SCRIPTS LAYER: USER PORTAL RUNTIME
   Project: Shree Shyam Library Command Core Module Execution
   Rules: Clean Vanilla ECMAScript Execution Architecture
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  const authFormElement   = document.getElementById('auth-submit-form');
  const submitButton      = document.getElementById('submit-btn');
  const submitLabelText   = document.getElementById('btn-text-label');
  const submitSpinnerIcon = document.getElementById('btn-spinner-element');
  const pinInputField     = document.getElementById('login-pin');
  const pinToggleButton   = document.getElementById('pin-toggle-btn');

  // Interactive PIN Eye Toggle Trigger
  if (pinToggleButton && pinInputField) {
    pinToggleButton.addEventListener('click', function () {
      const isCurrentlyHidden = pinInputField.type === 'password';
      pinInputField.type = isCurrentlyHidden ? 'text' : 'password';
      pinToggleButton.setAttribute('aria-label', isCurrentlyHidden ? 'Hide Password' : 'Show Password');
    });
  }

  // Prevent Double Submit State Lockouts
  if (authFormElement && submitButton) {
    authFormElement.addEventListener('submit', function () {
      submitButton.disabled = true;
      submitButton.classList.add('disabled');
      if (submitLabelText) submitLabelText.textContent = 'LOGGING IN...';
      if (submitSpinnerIcon) {
        submitSpinnerIcon.classList.remove('btn-spinner-hidden');
        submitSpinnerIcon.classList.add('btn-spinner-visible');
      }
    });
  }
});