const express = module.require("express");
const app = express();

//HTTP request, GET, POST, PUT, DELETE
app.get("/", (req, res) => {
  res.send("歡迎來到網頁首頁");
});

app.get("/another", (req, res) => {
  res.send("Another Page\n" + JSON.stringify(req.headers) + "\n\n");
  console.log(res);
  // res.send("----------------");
  // res.send(JSON.stringify(res));
});

//port, callbackFn
app.listen(3000, () => {
  console.log("listening on port 3000...");
});
