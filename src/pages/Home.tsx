import React, { useMemo, useState } from "react";
import { Input, Page } from "zmp-ui";
import { catalog, Product } from "../lib/catalog";
import { vnd } from "../lib/price";
import { ProductSheet } from "../components/ProductSheet";
import logo from "../assets/logo.svg";

const ALL = "all";

const normalize = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").toLowerCase();

export function HomePage() {
  const [category, setCategory] = useState(ALL);
  const [keyword, setKeyword] = useState("");
  const [selected, setSelected] = useState<Product | null>(null);

  const products = useMemo(() => {
    const k = normalize(keyword.trim());
    return catalog.products.filter(
      (p) => (category === ALL || p.category === category) && (!k || normalize(p.name).includes(k)),
    );
  }, [category, keyword]);

  return (
    <Page className="page home">
      <header className="shop-header">
        <img src={logo} alt="" className="logo" />
        <div>
          <div className="shop-name">{catalog.shop.name}</div>
          <div className="muted small">Bản demo · đặt hàng ngay trong Zalo</div>
        </div>
      </header>

      <div className="pad">
        <Input.Search placeholder="Tìm áo, quần, váy..." value={keyword} onChange={(e) => setKeyword(e.target.value)} clearable />
      </div>

      <div className="banners" aria-label="Khuyến mãi">
        {catalog.banners.map((b) => (
          <div key={b.title} className="banner" style={{ background: b.bg, color: b.fg }}>
            <div className="banner-title">{b.title}</div>
            <div className="banner-sub">{b.subtitle}</div>
          </div>
        ))}
      </div>

      <div className="chips scroll pad">
        {[{ id: ALL, name: "Tất cả" }, ...catalog.categories].map((c) => (
          <button key={c.id} type="button" className={`chip ${category === c.id ? "chip-on" : ""}`} onClick={() => setCategory(c.id)}>
            {c.name}
          </button>
        ))}
      </div>

      {products.length === 0 ? (
        <div className="empty">Không tìm thấy món nào. Thử từ khóa khác nhé.</div>
      ) : (
        <div className="grid pad">
          {products.map((p) => (
            <button key={p.id} type="button" className="card" onClick={() => setSelected(p)}>
              <div className="card-image" style={{ backgroundImage: `url("${p.image}")` }}>
                {p.salePrice && <span className="tag">-{vnd(p.price - p.salePrice)}</span>}
              </div>
              <div className="card-name">{p.name}</div>
              <div className="price-row">
                <span className="price">{vnd(p.salePrice ?? p.price)}</span>
                {p.salePrice && <span className="price-old">{vnd(p.price)}</span>}
              </div>
            </button>
          ))}
        </div>
      )}

      <ProductSheet product={selected} onClose={() => setSelected(null)} />
    </Page>
  );
}
