function Nav({ msg }) {
  return (
    <>
      <nav style={{ backgroundColor: "lightblue" }}>
        <ul>
          <li>
            <a href="#" style={{ color: "red" }}>
              這是一個連結{msg}
            </a>
          </li>
          <li>
            <a href="#" style={{ color: "red" }}>
              這是另一個連結{msg}
            </a>
          </li>
        </ul>
      </nav>
    </>
  );
}

export default Nav;
