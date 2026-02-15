const Search = ({searchterm, setsearchterm}) => {
  return (
    <div className="search">
     <div>
        <img src="./search.png" alt="search icon" />
      <input
       type="text"
       placeholder="Find the your favourite from hundred of movies"
       value={searchterm}
       onChange={(e) => setsearchterm(e.target.value)}
       />
     </div>
    </div>
  );
};

export default Search;