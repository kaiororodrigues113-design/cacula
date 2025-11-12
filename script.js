const displayEl = document.getElementById('display');
const keys = document.querySelector('.keys');

let current = '0';       
let previous = null;      
let operator = null;      
let waitingForNewNumber = false;

function formatForDisplay(valueStr){
  
  if (valueStr === null || valueStr === undefined) return '0';
 
  if (valueStr.includes('.')) {
    
    valueStr = valueStr.replace(/\.?0+$/,'').replace(/\.$/,'');
  }
  return valueStr.replace('.',',');
}

function toNumber(str){ 
  if (str === null || str === undefined || str === '') return 0;
  return Number(str.replace(',', '.'));
}

function inputDigit(d){
  if (waitingForNewNumber){
    current = d;
    waitingForNewNumber = false;
  } else {
    if (current === '0') current = d;
    else current += d;
  }
  updateDisplay();
}

function inputDecimal(){
  
  if (waitingForNewNumber){
    current = '0,';
    waitingForNewNumber = false;
    updateDisplay();
    return;
  }
  if (!current.includes(',') && !current.includes('.')){
    current += ',';
    updateDisplay();
  }
}

function clearAll(){
  current = '0';
  previous = null;
  operator = null;
  waitingForNewNumber = false;
  updateDisplay();
}

function backspace(){
  if (waitingForNewNumber) return;
  if (current.length <= 1){
    current = '0';
  } else {
    current = current.slice(0, -1);
  }
  updateDisplay();
}

function toggleSign(){
  
  let num = toNumber(current);
  num = -num;
  current = String(num).replace('.', ',');
  updateDisplay();
}

function percent(){
  let num = toNumber(current);
  num = num / 100;
  current = String(num).replace('.', ',');
  updateDisplay();
}

function handleOperator(nextOp){
  const inputValue = toNumber(current);

  if (previous === null){
    previous = String(inputValue);
  } else if (operator){
    const result = operate(Number(previous), inputValue, operator);
    previous = String(result);
  }

  operator = nextOp;
  waitingForNewNumber = true;
  current = formatForDisplay(previous); 
  current = current.replace(',', '.'); 
  current = current.replace('.', ',');
  updateDisplay();
}

function operate(a, b, op){
  
  let res = 0;
  switch(op){
    case '+': res = a + b; break;
    case '-': res = a - b; break;
    case '*': res = a * b; break;
    case '/':
      if (b === 0) return 'Erro'; 
      res = a / b; break;
    default: res = b;
  }
  
  if (typeof res === 'number'){
    res = Math.round((res + Number.EPSILON) * 1e12) / 1e12;
  }
  return res;
}

function calculate(){
  if (operator === null || previous === null) return;
  const result = operate(Number(previous), toNumber(current), operator);
  if (result === 'Erro'){
    current = 'Erro';
  } else {
    current = String(result).replace('.', ',');
  }
  previous = null;
  operator = null;
  waitingForNewNumber = true;
  updateDisplay();
}

function updateDisplay(){
  displayEl.textContent = formatForDisplay(current.toString().replace('.', ','));
}

keys.addEventListener('click', (e)=>{
  const btn = e.target.closest('button');
  if (!btn) return;

  if (btn.dataset.number !== undefined){
    inputDigit(btn.dataset.number);
    return;
  }

  const action = btn.dataset.action;
  switch(action){
    case 'decimal': inputDecimal(); break;
    case 'clear': clearAll(); break;
    case 'sign': toggleSign(); break;
    case 'percent': percent(); break;
    case 'add': handleOperator('+'); break;
    case 'subtract': handleOperator('-'); break;
    case 'multiply': handleOperator('*'); break;
    case 'divide': handleOperator('/'); break;
    case 'equals': calculate(); break;
  }
});

window.addEventListener('keydown', (e)=>{
  const key = e.key;
  if (/\d/.test(key)) {
    inputDigit(key);
    e.preventDefault();
    return;
  }
  if (key === ',' || key === '.') {
    inputDecimal();
    e.preventDefault();
    return;
  }
  if (key === '+' || key === '='){
    if (key === '+') handleOperator('+');
    else calculate();
    e.preventDefault();
    return;
  }
  if (key === '-') { handleOperator('-'); e.preventDefault(); return; }
  if (key === '*' || key === 'x' || key === 'X') { handleOperator('*'); e.preventDefault(); return; }
  if (key === '/' || key === '÷') { handleOperator('/'); e.preventDefault(); return; }
  if (key === 'Enter') { calculate(); e.preventDefault(); return; }
  if (key === 'Backspace') { backspace(); e.preventDefault(); return; }
  if (key.toLowerCase() === 'c') { clearAll(); e.preventDefault(); return; }
});


clearAll();
