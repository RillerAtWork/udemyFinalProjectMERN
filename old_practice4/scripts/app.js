const express = require("express");
const path = require("path");
const app = express();

app.use(express.static("public"));
app.use(express.json());
app.use(express.urlencoded({ extends: true }));

//HTTP request, GET, POST, PUT, DELETE
app.get("/", (req, res) => {
  res.send("歡迎來到網頁首頁");
});
app.get("/another", (req, res) => {
  // res.redirect("/actualAnother");
  res.send("Another Page");
});
app.get("/actualAnother", (req, res) => {
  res.send("Acutally another Page");
});
app.get("/exampleget", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "exampleget.html"));
});
app.get("/formCommitGet", (req, res) => {
  res.send(req.query);
});
app.get("/examplepost", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "examplepost.html"));
});
app.post("/formCommitPost", (req, res) => {
  console.log(req.body);
  res.send(req.body);
});
app.get("/fruit", (req, res) => {
  // res.redirect("/actualAnother");
  res.send("fruit Page");
});
app.get("/fruit/:somekindoffruit", (req, res) => {
  // res.redirect("/actualAnother");
  res.send("fruit Page: " + req.params.somekindoffruit);
});
app.get(/(.*)/, (req, res) => {
  res.status(404).send("Page not exists..."); // return res obj
});
//port, callbackFn
app.listen(3000, () => {
  console.log("listening on port 3000...");
});
