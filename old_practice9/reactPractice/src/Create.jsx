import { useState } from "react";

function Create({ msg, setMsg }) {
  let [ipt, setIpt] = useState("");
  const buttonHandler = (e) => {
    e.preventDefault();
    setMsg((msg) => [...msg, ipt]);
    setIpt(() => "");
  };
  const inputHandler = (e) => {
    setIpt(() => e.target.value);
  };
  return (
    <>
      <form>
        <input onChange={inputHandler} type="text" name="test" value={ipt} />
        <button onClick={buttonHandler}>改名按鈕</button>
      </form>
      <h1>{msg}</h1>
    </>
  );
}

export default Create;
