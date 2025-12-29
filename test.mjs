function Foo(name) {
  this.name = name;
}

Foo.prototype.sayHi = function () {
  console.log(this.name);
};

const BoundFoo = Foo.bind({ name: "bound" });
console.log(1);
console.log(Foo);
console.log(2);
console.log(Foo.prototype);
console.log(3);
console.log(BoundFoo.prototype);
console.log(4);
console.log(BoundFoo);

Foo === BoundFoo; // false（全新 function）
Foo.prototype === BoundFoo.prototype; // false
