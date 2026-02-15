import { use, useEffect ,useState } from 'react'
import viteLogo from '/vite.svg'
import './App.css'
import Search from './assets/components/search.jsx'
import Spinner from './assets/components/spinner.jsx'
import Moviecard from './assets/components/Moviecard.jsx'
import { useDebounce } from 'react-use'
import { movieorder, updatesearchterm } from './appwrite.js'
const API_BASE_URL = 'https://api.themoviedb.org/3';

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

const API_OPTION = {
  method: 'GET',
  headers: {
    accept: "application/json",
    Authorization: `Bearer ${API_KEY}`
  } 
}
const App = () => { 
const [searchterm, setsearchterm] = useState('');
const [movieslist, setmovieslist] = useState([]);
const [errormessage, seterrormessage] = useState('');
const [loading, setloading] = useState(false);
const [movieorderlist, setmovieorderlist] = useState([]);

const [debouncedsearchterm, setdebouncedsearchterm] = useState('');

useDebounce(() => 
  setdebouncedsearchterm(searchterm)
, 1000, [searchterm]
);

const fetchmovies =  async(query='') => {
      setloading(true);
      try{
        const endpoint = query ?
             `${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}` 
             :`${API_BASE_URL}/discover/movie?sort_by=popularity.desc`;
        const response = await fetch(endpoint, API_OPTION);
        if(!response.ok){
          throw new Error('failed to fetch movies');
        }
        const data = await response.json();
        if(data.response === 'false'){
          seterrormessage(data.error || 'Failed to fetch movies. Please try again later.');
          setmovieslist([]);
          return;
        }
       
        setmovieslist(data.results || []);
        if(query && data.results.length > 0){
          await updatesearchterm(query, data.results[0]);
        }
        movieorder();

      }catch(error){
        seterrormessage('Failed to fetch movies. Please try again later.');
        console.log(`error fetching movies: ${error}`);
      }finally{
        setloading(false);
      }
    }

const loadtrendingmovies = async() => {
    try {
      const trendingmovies = await movieorder()
      setmovieorderlist(trendingmovies);
    } catch (error) {
      console.error("Error loading trending movies:", error);
    }
  }


useEffect(() => {
  fetchmovies(debouncedsearchterm);
}, [debouncedsearchterm ]);

 useEffect(() => {
  loadtrendingmovies();
 }, [])
  return (
    
   <main>
    <div className="pattern" />
      <div className="wrapper">
        <header>
          <img src="./hero.png" alt="hero banner" />
          <h1>Choose<span className="text-gradient"> Movies </span>you like</h1> 
          <Search searchterm={searchterm} setsearchterm={setsearchterm} />
        </header>

        {movieorderlist.length > 0 && (
          
          <section className="trending">
            <h2 className="mt-[40px] mb-[40px]">Trending movies</h2>
            <ul>
              {movieorderlist.map((movie,index) => (
                <li key={movie.$id}>
                  <p> {index+1}</p>
                  <img src={movie.poster_url} alt={movie.title} />
                </li>
              ))}
            </ul>
          </section>
        )}
        <section className="movies">
          <h2 className="mt-[40px] mb-[40px]">All movies</h2>
          {loading ? (
            <Spinner />
          ) : errormessage ? (
            <p className="text-red-500">{errormessage}</p>
        ) : (
          <ul>
            {movieslist.map((movie) => (
              <Moviecard key={movie.id} movie={movie} />
              
            ))}
          </ul>
        )
        }
        </section>
        
      </div>
   </main>
  )
}


export default App
