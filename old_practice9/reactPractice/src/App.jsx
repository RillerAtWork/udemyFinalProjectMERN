// import "./App.css";
import Nav from "./Nav";
import Info from "./Info";

function App() {
  let users = [
    { name: "aaa", age: 15 },
    { name: "bbb", age: 16 },
    { name: "ccc", age: 17 },
  ];
  return (
    <>
      <Nav />
      {users.map((item) => {
        return <Info data={item} />;
      })}
      <h1>React 練習</h1>
    </>
  );
}

export default App;
