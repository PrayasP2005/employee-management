import { Router, Route, Switch } from "wouter";
import Dashboard from "./pages/dashboard";
import NotFound from "./pages/not-found";

function App() {
  return (
    <Router>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route component={NotFound} />
      </Switch>
    </Router>
  );
}

export default App;