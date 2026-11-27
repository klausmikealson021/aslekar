
import HomePage from "./pages/Home/HomePage";
import DesignLab from "./design-lab/DesignLab";
import AllRegularGiftsPage from "./pages/Home/components/RegularGifts/pages/AllRegularGiftsPage";

function App() {
  const currentPath = window.location.pathname;

  if (currentPath === "/design-lab") {
    return <DesignLab />;
  }

  if (currentPath === "/regular-gifts") {
    return <AllRegularGiftsPage />;
  }

  return <HomePage />;
}

export default App;
