import "../styles/main.scss";
import { initSkipLink } from "./core/a11y.js";
import BurgerMenu from "./components/BurgerMenu.js";

document.documentElement.classList.add("js");
initSkipLink();
new BurgerMenu().mount();

const pages = {
  home: () => import("./controllers/HomeController.js"),
  courses: () => import("./controllers/CatalogController.js"),
  details: () => import("./controllers/DetailsController.js"),
  enrollment: () => import("./controllers/EnrollmentController.js")
};

const loadPage = pages[document.body.dataset.page];

if (loadPage) {
  loadPage().then(({ default: Controller }) => new Controller().mount());
}
