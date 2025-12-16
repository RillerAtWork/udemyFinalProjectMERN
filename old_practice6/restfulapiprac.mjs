import express, { urlencoded } from "express";
import mongoose from "mongoose";
import { Schema } from "mongoose";
import { studentSchema as SchemaContext } from "./models/myschema.mjs";
const studentSchema = new Schema(SchemaContext.settings, SchemaContext.tools);
const Student = mongoose.model("Student", studentSchema, "students");
const app = express();
app.set("view engine", "ejs");
app.use(express.json());
app.use(urlencoded());

mongoose
  .connect("mongodb://127.0.0.1:27017/exampleDB")
  .then(() => console.log("conneted mongodb"))
  .catch((err) => {
    return err;
  });

app.listen(3000, () => {
  console.log("listening on port 3000");
});

app.get("/students", async (req, res) => {
  try {
    return res.send(await Student.findInCollection({}));
  } catch (err) {
    return res.status(500).send("Find Error");
  }
});
app.get("/students/:id", async (req, res) => {
  try {
    return res.send(await Student.findInCollection({ _id: req.params.id }));
  } catch (err) {
    return res.status(500).send("Find Error");
  }
});

app.post("/students", async (req, res) => {
  let { name, age, major, merit, other } = req.body;
  let data = {
    name,
    age,
    major,
    scholarship: { merit, other },
  };
  try {
    await Student.saveIntoCollection(data);
    return res.send("Created.");
  } catch (err) {
    return res.status(400).send(err.message);
  }
});

app.put("/students/:id", async (req, res) => {
  let id = req.params.id;
  let { name, age, major, merit, other } = req.body;
  let data = { name, age, major, merit, other };
  console.log(data);
  let isDataOk = true;
  for (let k of Object.keys(data)) {
    if (data[k] === undefined || data[k] === "") {
      isDataOk = false;
      return res.status(400).send("data violation");
    }
  }
  if (isDataOk) {
    data = {
      name,
      age,
      major,
      scholarship: { merit, other },
    };
    try {
      let msg = await Student.replaceOneIntoCollection({ _id: id }, data, {
        runValidators: true,
      });
      return res.send("updated " + JSON.stringify(msg));
    } catch (err) {
      return res.status(400).send("data violation " + err.message);
    }
  }
});

app.patch("/students/:id", async (req, res) => {
  const _id = req.params.id;
  const data = (({ name, age, major, merit, other }) => ({
    name,
    age,
    major,
    scholarship: { merit, other },
  }))(req.body);

  try {
    const msg = await Student.findOneAndUpdateIntoCollection(
      { _id },
      { $set: Student.toDotNotation(data) },
      { runValidators: true }
    );
    return res.send("patched " + msg);
  } catch (err) {
    return res.status(400).send("data violation " + err.message);
  }
});

app.delete("/students/:id", async (req, res) => {
  const _id = req.params.id;
  try {
    const msg = await Student.deleteOneFromCollection({ _id });
    return res.send("deleted " + JSON.stringify(msg));
  } catch (err) {
    return res.status(500).send("can't delete. " + err.message);
  }
});
