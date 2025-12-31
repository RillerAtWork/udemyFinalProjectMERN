function Picture({ src, title }) {
  return (
    <>
      <div className="picture">
        <p>{title}</p>
        <div className="imageContainer">
          <img src={src} alt="圖片" />
        </div>
        <p>
          下載圖片：
          <a target="_blank" href={src}>
            按一下
          </a>
        </p>
      </div>
    </>
  );
}

export default Picture;
