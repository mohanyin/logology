import {
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import RootLayout from "@/components/layout/RootLayout";
import PlayingPage from "@/pages/Playing";
import ShopPage from "@/pages/Shop";
import GameOverPage from "@/pages/GameOver";
import AddTileStopPage from "@/pages/AddTileStop";
import RemoveTileStopPage from "@/pages/RemoveTileStop";

const rootRoute = createRootRoute({
  component: RootLayout,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: PlayingPage,
});

const shopRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/shop",
  component: ShopPage,
});

const gameOverRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/game-over",
  component: GameOverPage,
});

const addTileStopRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/add-tile",
  component: AddTileStopPage,
});

const removeTileStopRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/remove-tile",
  component: RemoveTileStopPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  shopRoute,
  gameOverRoute,
  addTileStopRoute,
  removeTileStopRoute,
]);

export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
