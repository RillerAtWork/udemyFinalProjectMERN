// import { useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router";
import Nav from "./Nav";
import Info from "./Info";
import Create from "./Create";
import Layout from "./Layout";
import About from "./About";
import Homepage from "./Homepage";
import Http404 from "./Http404";

function App() {
  // let [msg, setMsg] = useState([]);
  // let users = [
  //   { name: "aaa", age: 15 },
  //   { name: "bbb", age: 16 },
  //   { name: "ccc", age: 17 },
  // ];
  return (
    <>
      {/* <Nav msg={msg} />
      <Create msg={msg} setMsg={setMsg} />
      {users.map((item) => {
        return <Info key={item.name} data={item} />;
      })}
      <h1>React 練習</h1> */}
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Homepage />}></Route>
            <Route path="about" element={<About />}></Route>
            <Route path="*" element={<Http404 />}></Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
