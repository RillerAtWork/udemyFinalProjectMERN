function Search({ search, input, setInput, setqueryPage }) {
  const inputHandler = (e) => {
    setInput(() => e.target.value);
  };
  return (
    <>
      <div className="search">
        <input
          type="text"
          name="search"
          className="input"
          onChange={inputHandler}
          value={input}
        />
        <button
          onClick={async () => {
            setqueryPage(() => 1);
            await search(input, true);
          }}
        >
          Search
        </button>
      </div>
    </>
  );
}

export default Search;
