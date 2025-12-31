import Search from "../components/Search";
import axios from "axios";
import { useState, useEffect, useCallback, useRef } from "react";
import Picture from "../components/Picture";

function Homepage() {
  let [input, setInput] = useState("");
  let [data, setData] = useState(null);
  let [queryPage, setqueryPage] = useState(1);
  const loadingRef = useRef(false);

  const fetchData = useCallback(async (input = "", page = 1, isNew = false) => {
    const authKey = import.meta.env.VITE_PEXELS_API_KEY;
    let reqUrl = "";
    let per_page = 15;
    if (input) {
      reqUrl = `https://api.pexels.com/v1/search/?query=${input}&page=${
        isNew ? 1 : page
      }&per_page=${per_page}`;
    } else {
      reqUrl = `https://api.pexels.com/v1/curated/?page=${
        isNew ? 1 : page
      }&per_page=${per_page}`;
    }
    let result = await axios.get(reqUrl, {
      headers: { Authorization: authKey },
    });
    return result;
  }, []);

  const search = async (input = "", isNew = false) => {
    if (loadingRef.current) return;

    loadingRef.current = true;
    const result = await fetchData(input, queryPage, isNew);
    setqueryPage((prev) => prev + 1);
    setData((prev) =>
      isNew ? [...result.data.photos] : [...prev, ...result.data.photos]
    );
    loadingRef.current = false;
  };
  useEffect(() => {
    fetchData("", 1, true).then((result) => {
      setqueryPage(() => 2);
      setData([...result.data.photos]);
    });
  }, [fetchData]);
  return (
    <>
      <div style={{ minHeight: "100vh" }}>
        <Search
          search={search}
          input={input}
          setInput={setInput}
          setData={setData}
          setqueryPage={setqueryPage}
        />
        <div className="pictures">
          {data &&
            data.map((item, index) => {
              return (
                <Picture
                  key={index}
                  src={item.src.large}
                  title={item.photographer}
                />
              );
            })}
        </div>
        <div className="morePicture">
          <button onClick={() => search(input)}>更多圖片</button>
        </div>
      </div>
    </>
  );
}

export default Homepage;
