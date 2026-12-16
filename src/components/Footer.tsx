import { useScrollToId } from '../lib/smoothScroll';
import { profile } from '../content/profile';

export default function Footer() {
  const scrollTo = useScrollToId();
  return <footer className="footer mono"><span>{profile.name.toUpperCase()}</span><span>BUILT WITH CARE</span><a href="#top" onClick={(event) => { event.preventDefault(); scrollTo('top'); }}>BACK TO THE TOP ↑</a></footer>;
}
