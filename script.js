// Basic Calculator – HTML, CSS, JavaScript
// Handles button clicks + keyboard input and respects operator precedence.

const display = document.getElementById("display");
const buttons = document.querySelectorAll(".btn, .btn-func, .btn-equal");

let expression = "";
let lastResultShown = false;

function updateDisplay(value) {
  display.textContent = value || "0";
}

// Append characters (digits, decimal, operators)
function append(char) {
  if (lastResultShown && /[0-9.]/.test(char)) {
    // Start a new expression if user starts typing a number after result
    expression = "";
    lastResultShown = false;
  }

  const lastChar = expression.slice(-1);

  // Prevent two operators in a row (except allowing minus after another operator for negative numbers if you want)
  if (isOperator(lastChar) && isOperator(char)) {
    // Replace the last operator instead of adding
    expression = expression.slice(0, -1) + char;
  } else if (char === "." && hasDecimalInCurrentNumber()) {
    // Prevent multiple decimals in the current number
    return;
  } else {
    expression += char;
  }

  updateDisplay(expression);
}

function isOperator(ch) {
  return ["+", "-", "*", "/"].includes(ch);
}

function hasDecimalInCurrentNumber() {
  // Look backwards from the end until an operator is found
  for (let i = expression.length - 1; i >= 0; i--) {
    if (isOperator(expression[i])) break;
    if (expression[i] === ".") return true;
  }
  return false;
}

// Clear everything
function clearAll() {
  expression = "";
  lastResultShown = false;
  updateDisplay("0");
}

// Delete last character
function deleteLast() {
  if (lastResultShown) {
    clearAll();
    return;
  }
  expression = expression.slice(0, -1);
  updateDisplay(expression || "0");
}

// Evaluate the expression safely
function calculate() {
  if (!expression) return;

  try {
    // Only allow digits, operators and decimal point
    const sanitized = expression.replace(/[^0-9+\-*/.]/g, "");

    // Use Function instead of eval, but still only for this simple case
    const result = Function(`"use strict"; return (${sanitized})`)();

    if (!isFinite(result)) {
      throw new Error("Math Error");
    }

    expression = result.toString();
    lastResultShown = true;
    updateDisplay(expression);
  } catch (err) {
    // Handle errors like division by zero or malformed expressions
    expression = "";
    updateDisplay("Error");
    lastResultShown = false;

    // Reset display after a short delay
    setTimeout(() => {
      updateDisplay("0");
    }, 1500);
  }
}

// Button click handling
buttons.forEach((btn) => {
  const value = btn.getAttribute("data-value");
  const action = btn.getAttribute("data-action");

  btn.addEventListener("click", () => {
    if (action === "clear") {
      clearAll();
    } else if (action === "delete") {
      deleteLast();
    } else if (action === "equals") {
      calculate();
    } else if (value) {
      append(value);
    }
  });
});

// Keyboard handling
document.addEventListener("keydown", (e) => {
  const key = e.key;

  if (/[0-9]/.test(key)) {
    append(key);
  } else if (["+", "-", "*", "/"].includes(key)) {
    append(key);
  } else if (key === ".") {
    append(".");
  } else if (key === "Enter" || key === "=") {
    e.preventDefault();
    calculate();
  } else if (key === "Backspace") {
    deleteLast();
  } else if (key === "Escape") {
    clearAll();
  }
});
