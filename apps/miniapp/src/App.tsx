
import HomePage from "./pages/Home/HomePage";
import AllRegularGiftsPage from "./pages/Home/components/RegularGifts/pages/AllRegularGiftsPage";

function App() {
  const currentPath = window.location.pathname;

  if (currentPath === "/regular-gifts") {
    return <AllRegularGiftsPage />;
  }

  return <HomePage />;
}

export default App;
