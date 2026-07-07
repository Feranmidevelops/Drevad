import { useSearchParams } from 'react-router-dom';
import CategoryPage from '../components/CategoryPage';

export default function SearchResultsPage() {
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  return <CategoryPage key={q} searchQuery={q} />;
}
