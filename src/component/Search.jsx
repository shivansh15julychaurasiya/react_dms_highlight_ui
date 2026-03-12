import { useSearchParams } from "react-router-dom";

function Search() {


// ================================ Vijay Chaurasiya Java Developer ===================================================



  const [searchParams] = useSearchParams();

  const url = searchParams.get("url");

  return (
    <div>
      <h1>Query Parameters</h1>
      <p>Name: {url}</p>
    </div>
  );
}

export default Search;