const express = require("express");
const app = express();

app.use(express.static("public"));

// app.set("view engine", "ejs");

app.get("/", (req, res) => {
  const languages = [
    { name: "Python", rating: 9.5, popularity: 9.7, trending: "super hot" },
    { name: "Java", rating: 9.4, popularity: 8.5, trending: "hot" },
    { name: "C++", rating: 9.2, popularity: 7.7, trending: "hot" },
    { name: "PHP", rating: 9.0, popularity: 5.7, trending: "decreasing" },
    { name: "JS", rating: 8.5, popularity: 8.7, trending: "hot" },
  ];
  res.render("index.ejs", { lang: languages });
});

app.get("/ejsGet", (req, res) => {
  let { name, age } = req.query;
  res.render("response.ejs", { name, age });
});

app.listen(3000, () => {
  console.log("listen on port 3000...");
});
