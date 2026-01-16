import { AuthProvider } from "./contexts/AuthProvider";
import AppBoot from "./AppBoot";

function App() {
  return (
    <>
      <AuthProvider>
        <AppBoot />
      </AuthProvider>
    </>
  );
}

export default App;
