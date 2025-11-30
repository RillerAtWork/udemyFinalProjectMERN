function printEvery3(n = 100) {
  for (let i = 1; i < n; i += 3) {
    console.log(i);
  }
}
// printEvery3();
// 1
// 4
// ...
// 88

function table9to9(n = 10) {
  for (let i = 1; i < n; i++) {
    for (let j = 1; j < n; j++) {
      console.log(i + " x " + j + " = " + i * j);
    }
  }
}
// table9to9();
// 1 x 1 = 1
// 1 x 2 = 2
// 1 x 3 = 3
// ...
// 1 x 9 = 9
// 2 x 1 = 2
// 2 x 2 = 4
// ...
// 9 x 9 = 81

function isUpperCase(str) {
  if (typeof str === "undefined" || str.length === 0) return false;
  return str[0] == str[0].toUpperCase();
}
// console.log(isUpperCase("ABCD")); // returns true
// console.log(isUpperCase("")); // returns false
// console.log(isUpperCase("aBCD")); // returns false

function isAllUpperCase(str) {
  if (typeof str === "undefined" || str.length === 0) return false;
  return str === str.toUpperCase();
}
// console.log(isAllUpperCase("ABCD")); // returns true
// console.log(isAllUpperCase("")); // returns false
// console.log(isAllUpperCase("ABCDEFGHIJKLm")); // returns false

function position(str) {
  if (typeof str === "undefined" || str.length === 0) {
    return -1;
  } else {
    temp = str.toUpperCase();
    for (let i = 0; i < str.length; i++) {
      if (str[i] == temp[i]) return str[i] + " " + i;
    }
  }
  return -1;
}
// console.log(position("abcd")); // prints -1
// console.log(position("AbcD")); // prints A 0
// console.log(position("abCD")); // prints C 2

function findSmallCount(arr, target) {
  let cnt = 0;
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] < target) cnt++;
  }
  return cnt;
}
// console.log(findSmallCount([1, 2, 3], 2)); // returns 1
// console.log(findSmallCount([1, 2, 3, 4, 5], 0)); // returns 0

function findSmallerTotal(arr, target) {
  let sum = 0;
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] < target) sum += arr[i];
  }
  return sum;
}
// console.log(findSmallerTotal([1, 2, 3], 3)); // returns 3
// console.log(findSmallerTotal([1, 2, 3], 1)); // returns 0
// console.log(findSmallerTotal([3, 2, 5, 8, 7], 999)); // returns 25
// console.log(findSmallerTotal([3, 2, 5, 8, 7], 0)); // returns 0

function stars(n) {
  for (let i = 1; i <= n; i++) {
    let temp = "";
    for (let j = 0; j < i; j++) temp += "*";
    console.log(temp);
  }
}
// stars(1);
// // *
// stars(4);
// // *
// // **
// // ***
// // ****

function stars2(n) {
  for (let i = 1; i <= n; i++) {
    let temp = "";
    for (let j = 0; j < i; j++) temp += "*";
    console.log(temp);
  }

  for (let i = n - 1; i >= 1; i--) {
    let temp = "";
    for (let j = 0; j < i; j++) temp += "*";
    console.log(temp);
  }
}
// stars2(1);
// // *
// stars2(2);
// // *
// // **
// // *
// stars2(3);
// // *
// // **
// // ***
// // **
// // *
// stars2(4);
// // *
// // **
// // ***
// // ****
// // ***
// // **
// // *

function fib(n) {
  if (n === 0) return 0;
  if (n < 2) return 1;
  return fib(n - 1) + fib(n - 2);
}
// console.log(fib(0)); // returns 0
// console.log(fib(1)); // returns 1
// console.log(fib(2)); // returns 1
// console.log(fib(3)); // returns 2
// console.log(fib(8)); // returns 21

function reverse(str) {
  let result = "";
  let len = str.length;
  for (let i = len - 1; i >= 0; i--) {
    result = result + str[i];
  }
  return result;
}
// console.log(reverse("abcd")); // returns "dcba"
// console.log(reverse("I am a good guy.")); // returns ".yug doog a ma I"

function swap(str) {
  let result = "",
    upstr = str.toUpperCase(),
    lowstr = str.toLowerCase();
  for (let i = 0; i < str.length; i++) {
    if (str[i] == upstr[i]) result += lowstr[i];
    else result += upstr[i];
  }
  return result;
}
// console.log(swap("Aloha")); // returns "aLOHA"
// console.log(swap("Love you.")); // returns "lOVE YOU."

function isPrime(n) {
  let test = Math.floor(Math.sqrt(n));
  if (n <= 1) return false;
  for (let i = 2; i <= test; i++) {
    if (n % i === 0) return false;
  }
  return true;
}
// console.log(isPrime(1)); // returns false
// console.log(isPrime(5)); // returns true
// console.log(isPrime(91)); // returns false
// console.log(isPrime(1000000)); // returns false

function palindrome(str) {
  let len = Math.floor(str.length / 2),
    right = str.length - 1;
  for (let left = 0; left < len; left++) {
    if (str[left] !== str[right]) return false;
    right--;
  }
  return true;
}
// console.log(palindrome("bearaeb")); // returns true
// console.log(palindrome("whatever revetahw")); // returns true
// console.log(palindrome("Aloha, how are you today?")); // returns false

function pyramid(n) {
  for (let i = n - 1; i >= 0; i--) {
    let temp = "";
    for (let j = i; j > 0; j--) temp += " ";
    for (let j = 2 * (n - i) - 1; j > 0; j--) temp += "*";
    console.log(temp);
  }
}
// pyramid(1);
// //*
// pyramid(2);
// //  *
// // ***
// pyramid(4);
// //    *
// //   ***
// //  *****
// // *******

function inversePyramid(n) {
  for (let i = 0; i < n; i++) {
    let temp = "";
    for (let j = i; j > 0; j--) temp += " ";
    for (let j = 2 * (n - i) - 1; j > 0; j--) temp += "*";
    console.log(temp);
  }
}
// inversePyramid(4);
// // *******
// //  *****
// //   ***
// //    *

function factorPrime(n) {
  const arr = [];
  if (isPrime(n)) {
    return "1 x " + n;
  } else {
    for (let i = 2; i <= n; i++) {
      while (n % i === 0) {
        arr.push(i);
        n /= i;
      }
    }
  }
  let result = arr[0] + " x";
  for (let i = 1; i < arr.length - 1; i++) result += " " + arr[i] + " x";
  result += " " + arr[arr.length - 1];
  return result;
}
// console.log(factorPrime(120)); // returns "2 x 2 x 2 x 3 x 5"

function mySort(arr) {
  let done = false;
  do {
    done = true;
    for (let i = 0; i < arr.length - 1; i++) {
      if (arr[i] > arr[i + 1]) {
        let temp = arr[i];
        arr[i] = arr[i + 1];
        arr[i + 1] = temp;
        done = false;
      }
    }
  } while (!done);
  return arr;
}
// console.log(mySort([17, 0, -3, 2, 1, 0.5])); // returns [-3, 0, 0.5, 1, 2, 17]

function distance(h, n) {
  let dis = h;
  for (let i = 1; i < n; i++) {
    h /= 2;
    dis += 2 * h;
  }
  return dis;
}
// console.log(distance(100, 4)); // 275
// console.log(distance(500, 7)); // 1484.375

function PPDI() {
  for (i = 100; i <= 999; i++) {
    a = i % 10;
    b = Math.floor(i / 10) % 10;
    c = Math.floor(i / 100) % 10;
    s = c * c * c + b * b * b + a * a * a;
    if (s === i) console.log(s);
  }
}
// PPDI();
// // 153
// // 370
// // 371
// // 407

function calc(a, n) {
  let result = 0;
  for (let i = 1; i <= n; i++) result += i * a * 10 ** (n - i);
  return result;
}
// console.log(calc(2, 3)); // returns 246
// console.log(calc(8, 5)); // returns 98760

function shuffle(arr) {
  let result = [];
  let len = arr.length;
  for (let i = 0; i < len; i++) {
    result.push(arr.splice(Math.floor(Math.random() * (len - i)), 1)[0]);
  }
  return result;
}
// console.log(shuffle([2, 11, 37, 42]));
// // returns 一個經過洗牌後的 array。
// // 可能是[42, 11, 37, 2]

function isSubsequence(substr, str) {
  let substrIndex = 0;
  let strIndex = 0;
  while (strIndex < str.length) {
    if (substr[substrIndex] === str[strIndex]) {
      substrIndex++;
      if (substrIndex === substr.length) return true;
    }
    strIndex++;
  }
  return false;
}
// console.log(isSubsequence("book", "brooklyn")); // true
// console.log(isSubsequence("CAATCGA", "TCAATCAGGATCCGCTGA")); // true
// console.log(isSubsequence("AATTAA", "TCAATCAGGATCCGCTGA")); // false

// // 100瓶需要7隻老鼠 ans:1000瓶10隻老鼠

// // 100人要站在64號位置
// // 1000人要站在512號位置

function nQueen(n) {
  let result = 0;
  let board = [];
  for (let i = 0; i < n; i++) {
    board[i] = [];
    for (let j = 0; j < n; j++) board[i][j] = null;
  }

  let x = 0;
  let y = 0;
  let loop = true;
  while (loop) {
    //try put a piece
    board[x][y] = "Q";
    let cannotPut = false;
    let offsetX = 0;
    let offsetY = 0;
    //check previos Q vertical
    while (offsetX < x) {
      if (board[offsetX][y] === "Q") cannotPut = true;
      offsetX++;
    }
    //check previos Q horizon
    while (!cannotPut && offsetY < y) {
      if (board[x][offsetY] === "Q") cannotPut = true;
      offsetY++;
    }
    //check back up diagonal
    offsetX = x - 1;
    offsetY = y - 1;
    while (!cannotPut && offsetX >= 0 && offsetY >= 0) {
      if (board[offsetX][offsetY] === "Q") cannotPut = true;
      offsetX--;
      offsetY--;
    }
    //check back down diagonal
    offsetX = x + 1;
    offsetY = y - 1;
    while (!cannotPut && offsetX < n && offsetY >= 0) {
      if (board[offsetX][offsetY] === "Q") cannotPut = true;
      offsetX++;
      offsetY--;
    }

    //roll back and check dead end
    if (!cannotPut) {
      console.log("ok");
      console.log(board);
      if (y === n - 1) {
        result++;
        board[x][y] = null;
        x++;
      } else {
        x = 0;
        y++;
      }
    }

    if (cannotPut) {
      console.log("not ok");
      console.log(board);
      board[x][y] = null;
      x++;
    }

    while (x >= n) {
      y--;
      for (let i = 0; i < n; i++) {
        if (board[i][y] === "Q") {
          board[i][y] = null;
          x = i + 1;
          break;
        }
      }
      if (y < 0) {
        console.log("finished");
        loop = false;
        break;
      }
    }
  }

  return result;
}
function nnQueen(n) {
  let result = 0;
  let board = [];
  for (let i = 0; i < n; i++) {
    board[i] = [];
    for (let j = 0; j < n; j++) board[i][j] = null;
  }

  let x = 0;
  let y = 0;
  let loop = true;
  let q = "Q";

  while (loop) {
    let offsetX = 0;
    let offsetY = 0;
    let cannotPut = false;
    //try put a piece
    board[x][y] = q;
    //check Q is able to put or not;
    while (offsetX < x) {
      if (board[offsetX][y] === q) cannotPut = true;
      offsetX++;
    }
    while (!cannotPut && offsetY < y) {
      if (board[x][offsetY] === q) cannotPut = true;
      offsetY++;
    }
    offsetX = x - 1;
    offsetY = y - 1;
    while (!cannotPut && offsetX >= 0 && offsetY >= 0) {
      if (board[offsetX][offsetY] === q) cannotPut = true;
      offsetX--;
      offsetY--;
    }
    offsetX = x + 1;
    offsetY = y - 1;
    while (!cannotPut && offsetX < n && offsetY >= 0) {
      if (board[offsetX][offsetY] === q) cannotPut = true;
      offsetX++;
      offsetY--;
    }

    if (!cannotPut) {
      console.log("ok");
      console.log(board);
      if (y === n - 1) {
        result++;
        board[x][y] = null;
        x++;
      } else {
        x = 0;
        y++;
      }
    } else {
      console.log("not ok");
      console.log(board);
      board[x][y] = null;
      x++;
    }

    //rollback and check dead end
    while (x >= n) {
      y--;
      for (let i = 0; i < n; i++) {
        if (board[i][y] === q) {
          board[i][y] = null;
          x = i + 1;
          break;
        }
      }
      if (y < 0) {
        console.log("finished");
        loop = false;
        break;
      }
    }
  }
  return result;
}
//n皇后

// console.log(nnQueen(8));

//compare to for loop
let arr = [1, 2, 3, 4, 5];

for (let i = 0; i < arr.length; i++) {
  console.log(arr[i]);
}

arr.forEach((i) => console.log(i));
arr.forEach((item, index) => console.log(item + " at the index of " + index));
