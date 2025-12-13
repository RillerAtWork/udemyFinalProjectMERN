import express from "express";
import mongoose from "mongoose";
import { Schema } from "mongoose";
const app = express();
let mutex = Promise.resolve();
mongoose
  .connect("mongodb://127.0.0.1:27017/exampleDB")
  .then(() => {
    console.log("connected mongoDB");
  })
  .catch((err) => {
    console.log(err);
  });
const studentSchema = new Schema(
  {
    name: { type: String, required: [true, "一定要填姓名"], maxlength: 25 },
    age: {
      type: Number,
      min: [0, "年齡不能小於0"],
      required: [true, "一定要填年齡"],
    },
    major: {
      type: String,
      required: function () {
        return this.scholarship.merit >= 2000;
      },
      enum: ["Finance", "Mathematics", "Enviroment Engineering", "Pychology"],
    },
    scholarship: {
      merit: { type: Number, default: 0 },
      other: { type: Number, default: 0 },
    },
  },
  {
    methods: {
      printTotalScholarship() {
        return this.scholarship.merit + this.scholarship.other;
      },
    },
    statics: {
      async findInCollection(q) {
        try {
          return await this.find(q).exec();
        } catch (err) {
          return err;
        }
      },
      async saveIntoCollection(data) {
        const newObject = new this(data);
        await newObject.save().then((saved) => {
          console.log("Saved");
          console.log(saved);
        });
      },
      async updateOneIntoCollection(q, updateq, option) {
        await this.updateOne(q, updateq, option)
          .exec()
          .then((msg) => {
            console.log(msg);
          })
          .catch((err) => {
            console.log(err);
          });
      },
      async updateManyIntoCollection(q, updateq, option) {
        await this.updateMany(q, updateq, option)
          .exec()
          .then((msg) => {
            console.log(msg);
          })
          .catch((err) => {
            console.log(err);
          });
      },
      async findOneAndUpdateIntoCollection(q, updateq, option) {
        option["new"] = true;
        await this.findOneAndUpdate(q, updateq, option)
          .exec()
          .then((msg) => {
            console.log(msg);
          })
          .catch((err) => {
            console.log(err);
          });
      },
      async deleteOneFromCollection(q) {
        await this.deleteOne(q)
          .exec()
          .then((msg) => {
            console.log(msg);
          })
          .catch((err) => {
            console.log(err);
          });
      },
      async deleteManyFromCollection(q) {
        await this.deleteMany(q)
          .exec()
          .then((msg) => {
            console.log(msg);
          })
          .catch((err) => {
            console.log(err);
          });
      },
    },
  }
);
studentSchema.methods.printTotalScholarship2 = function () {
  return this.scholarship.merit + this.scholarship.other;
};
studentSchema.statics.findInCollection2 = async function (q) {
  try {
    return await this.find(q).exec();
  } catch (err) {
    return err;
  }
};
const Student = mongoose.model("Student", studentSchema, "students");

const data = {
  name: "Sexier",
  age: 60,
  major: "Finance",
  scholarship: {
    merit: 3000,
    other: 5000,
  },
};

async function findInCollection(model, q) {
  try {
    return await model.find(q).exec();
  } catch (err) {
    return err;
  }
}
async function saveIntoCollection(model, data) {
  const newObject = new model(data);
  await newObject.save().then((saved) => {
    console.log("Saved");
    console.log(saved);
  });
}
async function updateOneIntoCollection(model, q, updateq, option) {
  await model
    .updateOne(q, updateq, option)
    .exec()
    .then((msg) => {
      console.log(msg);
    })
    .catch((err) => {
      console.log(err);
    });
}
async function updateManyIntoCollection(model, q, updateq, option) {
  await model
    .updateMany(q, updateq, option)
    .exec()
    .then((msg) => {
      console.log(msg);
    })
    .catch((err) => {
      console.log(err);
    });
}
async function findOneAndUpdateIntoCollection(model, q, updateq, option) {
  option["new"] = true;
  await model
    .findOneAndUpdate(q, updateq, option)
    .exec()
    .then((msg) => {
      console.log(msg);
    })
    .catch((err) => {
      console.log(err);
    });
}
async function deleteOneFromCollection(model, q) {
  await model
    .deleteOne(q)
    .exec()
    .then((msg) => {
      console.log(msg);
    })
    .catch((err) => {
      console.log(err);
    });
}
async function deleteManyFromCollection(model, q) {
  await model
    .deleteMany(q)
    .exec()
    .then((msg) => {
      console.log(msg);
    })
    .catch((err) => {
      console.log(err);
    });
}

async function enqueue(fn) {
  mutex = mutex.then(async () => fn());
  return mutex;
}

findInCollection(Student, {}).then((arr) => {
  for (let item of arr) {
    console.log(`${item.name}的總獎學金為：${item.printTotalScholarship2()}`);
  }
});
Student.findInCollection({}).then((arr) => {
  for (let item of arr) {
    console.log(`${item.name}的總獎學金為：${item.printTotalScholarship2()}`);
  }
});
Student.findInCollection2({}).then((arr) => {
  for (let item of arr) {
    console.log(`${item.name}的總獎學金為：${item.printTotalScholarship2()}`);
  }
});

enqueue(() => saveIntoCollection(Student, data));
enqueue(() => deleteOneFromCollection(Student, { name: data.name }));
enqueue(() => Student.saveIntoCollection(data));
enqueue(() => Student.deleteOneFromCollection({ name: data.name }));
enqueue(() => saveIntoCollection(Student, data));
enqueue(() => deleteOneFromCollection(Student, { name: data.name }));

app.use(express.json());
app.use(express.urlencoded());
app.set("view engine", "ejs");

app.get("/", async (req, res) => {
  try {
    let data = await findInCollection(Student, {});
    res.send(data);
  } catch (err) {
    console.log(err);
  }
});

app.listen(3000, () => {
  console.log("listening on port 3000...");
});
