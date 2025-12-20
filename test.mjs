async function test() {
  console.log("async start");
  Promise.resolve().then(() => {
    console.log("async end");
  });
  console.log("async end 2");
}

console.log("script start");

test();

Promise.resolve().then(() => {
  console.log("promise then");
});

setTimeout(() => {
  console.log("timeout");
}, 0);

console.log("script end");
