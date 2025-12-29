import { useState } from "react";
import "./styles/Info.css";
function Info(props) {
  let [cnt, setCnt] = useState(0);
  return (
    <>
      <div className="info ">
        <h1>這是Info</h1>
        {Object.keys(props.data).map((k) => {
          return (
            <h1>
              {k}:{props.data[k]}
            </h1>
          );
        })}
        <button
          onClick={() => {
            setCnt((cnt) => cnt + 1);
          }}
        >
          {cnt}
        </button>
      </div>
    </>
  );
}

export default Info;
