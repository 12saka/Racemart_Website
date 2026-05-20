import { ShieldCheck, Truck, Zap } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useOutletContext, useSearchParams } from "react-router-dom";
import { CATEGORIES } from "../../app/config/constants";
import ProductGrid from "../../components/product/ProductGrid";
import { filterProducts } from "../../features/products/productSelectors";
import { getProducts, getProductCategories } from "../../services/productService";
import use3DTilt from "../../hooks/use3DTilt";
import useParallaxScroll from "../../hooks/useParallaxScroll";

export default function Home() {
  const { search } = useOutletContext();
  const [params] = useSearchParams();
  const [category, setCategory] = useState("All");
  const [maxPrice, setMaxPrice] = useState(100000);
  const [products, setProducts] = useState([]);
  const [dbCategories, setDbCategories] = useState([]);
  const [status, setStatus] = useState("loading");
  const query = search || params.get("q") || "";

  // Animation hooks
  const scrollOffset = useParallaxScroll();
  const heroTilt = use3DTilt();
  const dealTilt = use3DTilt();

  useEffect(() => {
    getProductCategories()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setDbCategories(data);
        } else {
          setDbCategories(CATEGORIES);
        }
      })
      .catch(() => {
        setDbCategories(CATEGORIES);
      });
  }, []);

  useEffect(() => {
    setStatus("loading");
    getProducts({ search: query, category })
      .then((items) => {
        setProducts(items);
        setStatus("ready");
      })
      .catch(() => {
        setProducts([]);
        setStatus("error");
      });
  }, [category, query]);

  const filteredProducts = useMemo(
    () => filterProducts(products, { query, category, maxPrice }),
    [category, maxPrice, query]
  );

  const heroParallaxStyle = {
    transform: `translateY(${scrollOffset * 0.12}px)`,
    transition: "transform 0.05s linear"
  };

  return (
    <div className="home-page">
      <section className="hero">
        <div className="category-panel" role="tablist" aria-label="Product Categories">
          <button
            role="tab"
            aria-selected={category === "All"}
            aria-controls="deals"
            className={category === "All" ? "active" : ""}
            onClick={() => setCategory("All")}
          >
            All categories
          </button>
          {dbCategories.map((item) => (
            <button
              key={item}
              role="tab"
              aria-selected={category === item}
              aria-controls="deals"
              className={category === item ? "active" : ""}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div
          className="hero-main"
          style={{ ...heroTilt.tiltStyle, ...heroParallaxStyle }}
          onMouseMove={heroTilt.handleMouseMove}
          onMouseLeave={heroTilt.handleMouseLeave}
        >
          <span className="badge-pill">Racemart Mega Deals</span>
          <h1>Shop faster with trusted local sellers</h1>
          <p>Phones, groceries, fashion, beauty, appliances, and daily essentials delivered with confidence.</p>
          <div className="hero-actions">
            <a className="btn btn-primary" href="#deals">Shop deals</a>
            <a className="btn btn-light" href="#why-racemart">Why Racemart</a>
          </div>
        </div>

        <aside
          className="deal-panel"
          style={dealTilt.tiltStyle}
          onMouseMove={dealTilt.handleMouseMove}
          onMouseLeave={dealTilt.handleMouseLeave}
        >
          <strong>Today only</strong>
          <span>Up to 35% off selected electronics</span>
          <small>Free delivery over KES 10,000</small>
        </aside>
      </section>

      <section id="why-racemart" className="trust-row">
        <div>
          <Truck size={22} />
          <span>Fast delivery</span>
        </div>
        <div>
          <ShieldCheck size={22} />
          <span>Verified sellers</span>
        </div>
        <div>
          <Zap size={22} />
          <span>Flash deals daily</span>
        </div>
      </section>

      <section id="deals" className="market-section" role="tabpanel" aria-label="Product Grid">
        <div className="section-header">
          <div>
            <span>Racemart picks</span>
            <h2>Top deals for you</h2>
          </div>
          <label className="price-filter">
            Max price
            <input
              type="range"
              min="1500"
              max="100000"
              step="500"
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
            />
          </label>
        </div>
        {status === "loading" && <div className="empty-state">Loading Racemart products...</div>}
        {status === "error" && <div className="empty-state">Unable to load products. Make sure the backend is running.</div>}
        {status === "ready" && <ProductGrid products={filteredProducts} />}
      </section>
    </div>
  );
}
