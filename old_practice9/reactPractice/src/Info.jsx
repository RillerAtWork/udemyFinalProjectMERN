import "./styles/Info.css";
function Info(props) {
  console.log(123);
  console.log(props);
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
      </div>
    </>
  );
}

export default Info;
