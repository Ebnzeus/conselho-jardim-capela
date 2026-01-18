import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Legislacao from "./pages/Legislacao";
import Noticias from "./pages/Noticias";
import Galeria from "./pages/Galeria";
import Sobre from "./pages/Sobre";
import Contato from "./pages/Contato";
import Cadastro from "./pages/Cadastro";
import Admin from "./pages/Admin";
import AdminNoticias from "./pages/AdminNoticias";
import AdminGaleria from "./pages/AdminGaleria";
import AdminMoradores from "./pages/AdminMoradores";
import AdminConfiguracoes from "./pages/AdminConfiguracoes";
import AdminLegislacao from "./pages/AdminLegislacao";
import AdminEventos from "./pages/AdminEventos";
import AdminAvisos from "./pages/AdminAvisos";
import AdminAlbums from "./pages/AdminAlbums";
import AdminVideos from "./pages/AdminVideos";
import AdminLinksUteis from "./pages/AdminLinksUteis";
import LinksUteis from "./pages/LinksUteis";
import NoticiasAgregadas from "./pages/NoticiasAgregadas";
import AdminNoticiasAgregadas from "./pages/AdminNoticiasAgregadas";

function Router() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        <Switch>
          <Route path={"/"} component={Home} />
          <Route path={"/legislacao"} component={Legislacao} />
          <Route path="/noticias" component={Noticias} />
          <Route path="/galeria" component={Galeria} />
          <Route path="/links-uteis" component={LinksUteis} />
          <Route path="/noticias-agregadas" component={NoticiasAgregadas} />
          <Route path="/sobre" component={Sobre} />
          <Route path="/contato" component={Contato} />
          <Route path="/cadastro" component={Cadastro} />
          <Route path="/admin" component={Admin} />
          <Route path="/admin/noticias" component={AdminNoticias} />
          <Route path="/admin/galeria" component={AdminGaleria} />
          <Route path="/admin/moradores" component={AdminMoradores} />
          <Route path="/admin/configuracoes" component={AdminConfiguracoes} />
          <Route path="/admin/legislacao" component={AdminLegislacao} />
          <Route path="/admin/eventos" component={AdminEventos} />
          <Route path="/admin/avisos" component={AdminAvisos} />
          <Route path="/admin/albums" component={AdminAlbums} />
          <Route path="/admin/videos" component={AdminVideos} />
      <Route path="/admin/links-uteis" component={AdminLinksUteis} />
          <Route path="/admin/noticias-agregadas" component={AdminNoticiasAgregadas} />
          <Route path={"/404"} component={NotFound} />
          <Route component={NotFound} />
        </Switch>
      </main>
      <Footer />
    </div>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
