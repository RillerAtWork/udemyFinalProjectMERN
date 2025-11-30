window.addEventListener("keydown", (e) => {
  if (e.key == "Enter") {
    e.preventDefault();
  }
});

let allBtn = document.querySelectorAll("button");
allBtn.forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.preventDefault();
  });
});

let ascendingBtn = document.querySelector("button#ascendingBtn");
let decendingBtn = document.querySelector("button#decendingBtn");
ascendingBtn.addEventListener("click", () => {
  sortingByGPA(false);
});
decendingBtn.addEventListener("click", () => {
  sortingByGPA(true);
});

let trashBtn = document.querySelectorAll("div.formRWD form.inputForm button");
trashBtn.forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.target.parentElement.parentElement.addEventListener(
      "animationend",
      (e) => {
        e.target.remove();
        calculateResult();
      }
    );
    e.target.parentElement.parentElement.style.animation =
      "removeAnimation 0.2s ease forwards";
  });
});

let allSelects = document.querySelectorAll("select");
allSelects.forEach((s) => {
  s.addEventListener("change", (e) => {
    changeBgColor(e.target);
    calculateResult();
  });
});
let allInputCredits = document.querySelectorAll("form input.classCredit");
allInputCredits.forEach((c) => {
  c.addEventListener("change", calculateResult);
});
let addItemButton = document.querySelector("div#addItem button");
addItemButton.addEventListener("click", createFormElements);

function changeBgColor(target) {
  let n = parseFloat(target.value);
  if (n <= 4.3 && n > 3.3) {
    target.style.backgroundColor = "green";
  } else if (n <= 3.3 && n > 2.3) {
    target.style.backgroundColor = "yellow";
  } else if (n <= 2.3 && n >= 1.7) {
    target.style.backgroundColor = "orange";
  } else if (n < 1.7 && n > 0) {
    target.style.backgroundColor = "red";
  } else if (n == 0) {
    target.style.backgroundColor = "gray";
  } else {
    target.style.backgroundColor = "white";
  }
}

function getCredits() {
  let allCreditsArr = [];
  let allCredits = document.querySelectorAll("form input.classCredit");
  allCredits.forEach((c) => {
    if (isNaN(c.valueAsNumber)) allCreditsArr.push(0);
    else allCreditsArr.push(c.valueAsNumber);
  });
  return allCreditsArr;
}

function getGPAs() {
  let allGPAArr = [];
  let allGPAs = document.querySelectorAll("select");
  allGPAs.forEach((n) => {
    if (n.value == "" || isNaN(n.value)) allGPAArr.push(0);
    else allGPAArr.push(parseFloat(n.value));
  });
  return allGPAArr;
}

function calculateResult() {
  let showResult = document.querySelector("p#gpaResult");
  let creds = getCredits(),
    gpas = getGPAs();
  let sum = 0,
    csum = 0;
  for (let i = 0; i < creds.length; i++) {
    if (gpas[i] > 0.1) sum += creds[i] * gpas[i];
    if (gpas[i] > 0) csum += creds[i];
  }
  if (csum == 0) showResult.textContent = (0.01).toFixed(1);
  else showResult.textContent = (sum / csum).toFixed(1);
}

function createFormElements() {
  const divRWD = document.createElement("div");
  divRWD.classList = "formRWD";

  // 建立 form
  const form = document.createElement("form");
  form.action = "";
  form.method = "get";
  form.className = "inputForm";

  // ===== 第一個 input: 課程名稱 =====
  const inputClassName = document.createElement("input");
  inputClassName.type = "text";
  inputClassName.setAttribute("list", "課程清單");
  inputClassName.name = "課程名稱";
  inputClassName.placeholder = "課程名稱";
  inputClassName.className = "className";

  form.appendChild(inputClassName);

  // ===== 課程編號 input =====
  const classNumber = document.createElement("input");
  classNumber.type = "number";
  classNumber.name = "classNumber";
  classNumber.min = "100";
  classNumber.max = "999";
  classNumber.step = "1";
  classNumber.placeholder = "課程編號";
  classNumber.className = "classNumber";

  form.appendChild(classNumber);

  // ===== 課程學分 input =====
  const classCredit = document.createElement("input");
  classCredit.type = "number";
  classCredit.name = "classCredit";
  classCredit.min = "0";
  classCredit.max = "6";
  classCredit.step = "1";
  classCredit.placeholder = "課程學分";
  classCredit.className = "classCredit";
  classCredit.addEventListener("change", calculateResult);

  form.appendChild(classCredit);

  // ===== GPA 下拉選單 =====
  const gpaSelect = document.createElement("select");
  gpaSelect.name = "GPA";
  gpaSelect.className = "gpaSelect";

  // GPA 選項
  const gpaOptions = [
    ["", ""],
    ["4.3", "A+"],
    ["4.0", "A"],
    ["3.7", "A-"],
    ["3.3", "B+"],
    ["3.0", "B"],
    ["2.7", "B-"],
    ["2.3", "C+"],
    ["2.0", "C"],
    ["1.7", "C-"],
    ["1.0", "D"],
    ["0.1", "F"],
  ];

  gpaOptions.forEach(([value, text]) => {
    const op = document.createElement("option");
    op.value = value;
    op.textContent = text;
    gpaSelect.appendChild(op);
  });
  gpaSelect.addEventListener("change", (e) => {
    changeBgColor(e.target);
    calculateResult();
  });
  form.appendChild(gpaSelect);

  // ===== Trash 按鈕 =====
  const trashButton = document.createElement("button");
  trashButton.textContent = "Trash";
  trashButton.addEventListener("click", (e) => {
    e.preventDefault();
    e.target.parentElement.parentElement.addEventListener(
      "animationend",
      (e) => {
        e.target.remove();
        calculateResult();
      }
    );
    e.target.parentElement.parentElement.style.animation =
      "removeAnimation 0.2s ease forwards";
  });

  form.appendChild(trashButton);

  // ===== 把完成的 form 放到 DOM =====
  // document.body.appendChild(form);
  // 或者 append 到你想放的地方
  divRWD.appendChild(form);
  document.querySelector("div.allInputs").appendChild(divRWD);
}

function sortingByGPA(isReverse) {
  let allGPAArr = [],
    sortedArr = [],
    divRWDs = [];
  let allGPAs = document.querySelectorAll("select");
  let divAllInputs = document.querySelector("div.allInputs");
  allGPAs.forEach((target) => {
    divRWDs.push(target.parentElement.parentElement);
    if (target.value == "" || isNaN(target.value)) allGPAArr.push(0);
    else allGPAArr.push(parseFloat(target.value));
  });
  divAllInputs.innerHTML = "";
  sortedArr = [...allGPAArr];
  sortedArr.sort();
  if (isReverse) {
    sortedArr.reverse();
  }
  sortedArr.forEach((i) => {
    allGPAArr.forEach((j, index) => {
      if (i === j) divAllInputs.appendChild(divRWDs[index]);
    });
  });
}
