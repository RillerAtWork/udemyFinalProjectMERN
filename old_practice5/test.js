async function autoUnWrapped() {
  console.log("enter async function");
  return new Promise((resolved) => {
    console.log("enter Promise ConFn");
    resolved("resolved");
  });
}

let a = autoUnWrapped();
console.log(a);
console.log(
  a
    .then(async (data) => {
      console.log(a);
      console.log(data);
      console.log("finished");
      return "Pass to finished 2";
    })
    .then(async (data) => {
      console.log(a);
      console.log(data);
      console.log("finished 2");
      return new Promise((resolved2) => {
        console.log("Pass to finished 3 enter Promise ConFn");
        resolved2("resolved 2");
      });
    })
    .then(async (data) => {
      console.log(a);
      console.log(data);
      console.log("finished 3");
    })
    .then(async (data) => {
      console.log(a);
      console.log(data);
      console.log("finished 4");
    })
);
