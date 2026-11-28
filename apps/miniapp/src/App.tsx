
import HomePage from "./pages/Home/HomePage";
import AllRegularGiftsPage from "./pages/Home/components/RegularGifts/pages/AllRegularGiftsPage";
import AllCollectibleGiftsPage from "./pages/Home/components/CollectibleGifts/pages/AllCollectibleGiftsPage";

function App() {
  const currentPath = window.location.pathname;

  if (currentPath === "/regular-gifts") {
    return <AllRegularGiftsPage />;
  }

  if (currentPath === "/collectible-gifts") {
    return <AllCollectibleGiftsPage />;
  }

  return <HomePage />;
}

export default App;
