import express, { urlencoded } from "express";
import mongoose from "mongoose";
import methodOverride from "method-override";
import { Schema } from "mongoose";
import { studentSchema as SchemaContext } from "./models/myschema.mjs";
const studentSchema = new Schema(SchemaContext.settings, SchemaContext.tools);
const Student = mongoose.model("Student", studentSchema, "students");
const app = express();
app.set("view engine", "ejs");

app.use(express.static("public"));
app.use(methodOverride("_method"));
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
    return res.render("student_index", {
      data: await Student.findInCollection({}, true),
    });
  } catch (err) {
    return res.status(500).render("student_error", { err });
  }
});
app.get("/students/new", async (req, res) => {
  try {
    return res.render("student_create");
  } catch (err) {
    return res.status(500).render("student_error", { err });
  }
});
app.get("/students/delete", async (req, res) => {
  try {
    return res.render("student_delete", {
      data: await Student.findInCollection({}, true),
    });
  } catch (err) {
    return res.status(500).render("student_error", { err });
  }
});
app.get("/students/:_id/edit", async (req, res) => {
  const { _id } = req.params;
  try {
    const data = await Student.findInCollection({ _id }, true);
    if (Object.keys(data).length === 0) throw TypeError;
    else {
      return res.render("student_edit", {
        data,
      });
    }
  } catch (err) {
    return res
      .status(500)
      .render("student_error", { err: { message: "Data Not Found" } });
  }
});
app.post("/students/new", async (req, res) => {
  const data = (({ name, age, major, merit, other }) => ({
    name,
    age,
    major,
    scholarship: { merit, other },
  }))(req.body);
  try {
    return res.render("student_create", {
      created: await Student.saveIntoCollection(data),
    });
  } catch (err) {
    return res.status(400).render("student_error", { err });
  }
});
app.put("/students/:_id/edit", async (req, res) => {
  const { _id } = req.params;
  let { name, age, major, merit, other } = req.body;
  let data = { name, age, major, merit, other };
  let isDataOk = true;
  for (let k of Object.keys(data)) {
    if (data[k] === undefined || data[k] === "") {
      isDataOk = false;
      return res
        .status(400)
        .render("student_error", { err: { message: "Data violation" } });
    }
  }
  if (isDataOk) {
    data = {
      _id,
      name,
      age,
      major,
      scholarship: { merit, other },
    };
    try {
      await Student.replaceOneIntoCollection({ _id }, data, {
        runValidators: true,
      });
      return res.render("student_edit", {
        data: [data],
        updated: "Updated",
      });
    } catch (err) {
      return res.status(400).render("student_error", { err });
    }
  }
});
app.delete("/students/:_id", async (req, res) => {
  const { _id } = req.params;
  try {
    await Student.deleteOneFromCollection({ _id });
    return res.redirect("/students/delete");
  } catch (err) {
    return res.status(500).render("student_error", { err });
  }
});
app.get(/(.*)/, (req, res) => {
  res
    .status(404)
    .render("student_error", { err: { message: "Page Not Found..." } }); // return res obj
});
