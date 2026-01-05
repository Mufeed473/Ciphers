const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// Clean text
const clean = t => t.toUpperCase().replace(/[^A-Z]/g, "");

// Check repeated letters
const hasRepeat = k => new Set(k).size !== k.length;

// Output card
const card = (title, input, output) => `
<div class="step">
<b>${title}</b><br>
Input: ${input}<br>
Output: ${output}
</div>`;

// =========================
// 1️⃣ Caesar Cipher
function caesar(text, shift) {
  shift = shift % 26;
  return [...text].map(c => A[(A.indexOf(c) + shift) % 26]).join("");
}

// =========================
// 2️⃣ Monoalphabetic Cipher
function mono(text, key) {
  key = [...new Set(clean(key))].join("");
  const map = key + A.replace(new RegExp("[" + key + "]", "g"), "");
  return [...text].map(c => map[A.indexOf(c)]).join("");
}

// =========================
// 3️⃣ Playfair Cipher (simplified)
function playfair(text) {
  if (text.length % 2) text += "X";
  return text.match(/.{1,2}/g).join(" ");
}

// =========================
// 4️⃣ Hill Cipher General (matrix n x n)
function hillMatrixEncrypt(text, key) {
  text = clean(text);
  key = clean(key);

  // Determine matrix size n
  let n = Math.ceil(Math.sqrt(key.length));
  const matSize = n * n;

  // Repeat key to fill n*n matrix
  while (key.length < matSize) key += key;
  key = key.slice(0, matSize);

  // Create key matrix
  const matrix = [];
  for (let i = 0; i < n; i++) {
    matrix[i] = [];
    for (let j = 0; j < n; j++) {
      matrix[i][j] = A.indexOf(key[i * n + j]);
    }
  }

  // Pad plaintext to multiple of n
  while (text.length % n) text += "X";

  let result = "";
  for (let i = 0; i < text.length; i += n) {
    const block = [];
    for (let j = 0; j < n; j++) block[j] = A.indexOf(text[i + j]);

    // Multiply key matrix with block vector mod 26
    const encBlock = [];
    for (let row = 0; row < n; row++) {
      let sum = 0;
      for (let col = 0; col < n; col++) sum += matrix[row][col] * block[col];
      encBlock[row] = sum % 26;
    }

    // Convert to letters
    result += encBlock.map(num => A[num]).join("");
  }

  return result;
}

// =========================
// 5️⃣ VIC Cipher (EAT/ON/RIS + 4561)
function vic(text) {
  const nums = [...text].map(c => A.indexOf(c) % 10).join("");
  const key = "4561";
  let res = "";
  for (let i = 0; i < nums.length; i++) {
    res += A[(parseInt(nums[i]) + parseInt(key[i % 4])) % 26];
  }
  return res;
}

// =========================
// Main function
function start() {
  const out = document.getElementById("output");
  const err = document.getElementById("error");
  out.innerHTML = "";
  err.innerText = "";

  const textInput = document.getElementById("plaintext").value;
  const keywordInput = document.getElementById("keyword").value;
  const shift = parseInt(document.getElementById("shift").value) || 3;

  const ptext = clean(textInput);
  const keyword = clean(keywordInput);

  if (!ptext) { err.innerText = "Enter valid plaintext A-Z"; return; }
  if (!keyword) { err.innerText = "Keyword required for Mono/Playfair/Hill"; return; }
  if (hasRepeat(keyword)) { err.innerText = "Keyword contains repeated letters"; return; }

  // Sequential encryption
  const c1 = caesar(ptext, shift);
  const c2 = mono(c1, keyword);
  const c3 = playfair(c2);
  const c4 = hillMatrixEncrypt(c2, keyword);
  const c5 = vic(c4);

  out.innerHTML += card("1️⃣ Caesar Cipher", ptext, c1);
  out.innerHTML += card("2️⃣ Monoalphabetic Cipher", c1, c2);
  out.innerHTML += card("3️⃣ Playfair Cipher", c2, c3);
  out.innerHTML += card("4️⃣ Hill Cipher ("+Math.ceil(Math.sqrt(keyword.length))+"x"+Math.ceil(Math.sqrt(keyword.length))+")", c2, c4);
  out.innerHTML += card("5️⃣ VIC Cipher (EAT/ON/RIS + 4561)", c4, c5);
}
