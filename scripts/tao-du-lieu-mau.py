"""Tạo dữ liệu mẫu (src/data/catalog.json) và logo cho bản demo.

Chạy từ thư mục gốc:  python scripts/tao-du-lieu-mau.py
Ảnh là hình minh họa SVG. Shop thật thì thay trường "image" bằng link ảnh của shop.
App và server cùng đọc catalog.json; server dùng nó để tự tính lại tiền đơn hàng.
"""
import json
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def uri(svg):
    return "data:image/svg+xml;charset=utf-8," + urllib.parse.quote(svg)


SHAPES = {
    "tee": "M60 40 L85 28 Q100 40 115 28 L140 40 L160 70 L138 80 L132 70 L132 170 L68 170 L68 70 L62 80 L40 70 Z",
    "shirt": "M62 38 L88 28 L100 46 L112 28 L138 38 L160 72 L140 82 L134 74 L134 172 L66 172 L66 74 L60 82 L40 72 Z M100 46 L100 172",
    "pants": "M66 30 L134 30 L140 172 L110 172 L100 80 L90 172 L60 172 Z",
    "shorts": "M64 50 L136 50 L142 130 L108 130 L100 92 L92 130 L58 130 Z",
    "dress": "M82 28 L118 28 L120 62 L150 172 L50 172 L80 62 Z",
    "bag": "M56 76 L144 76 L150 172 L50 172 Z M78 76 Q78 36 100 36 Q122 36 122 76",
}


def garment(shape, fill, bg="#f5efe6"):
    return uri(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="{bg}"/>'
        f'<g transform="translate(100 100) scale(0.68) translate(-100 -100)">'
        f'<path d="{SHAPES[shape]}" fill="{fill}" stroke="#3f3a33" stroke-width="4" stroke-linejoin="round"/></g></svg>'
    )


SIZES = ["S", "M", "L", "XL"]
SIZE_GUIDE = "S 45–52kg · M 52–60kg · L 60–68kg · XL 68–76kg. Phân vân giữa hai size thì chọn size lớn hơn."

CATEGORIES = [
    {"id": "ao-thun", "name": "Áo thun"},
    {"id": "so-mi", "name": "Sơ mi"},
    {"id": "quan", "name": "Quần"},
    {"id": "vay", "name": "Váy"},
    {"id": "phu-kien", "name": "Phụ kiện"},
]

PRODUCTS = [
    dict(id="p1", name="Áo thun cotton basic", category="ao-thun", price=159000, salePrice=129000, shape="tee", fill="#f7f7f2",
         sizes=SIZES, colors=["Trắng", "Đen", "Be"], description="Cotton 100%, dày vừa, mặc đi làm hay đi chơi đều hợp."),
    dict(id="p2", name="Áo thun oversize", category="ao-thun", price=199000, shape="tee", fill="#2f2f2f",
         sizes=SIZES, colors=["Đen", "Trắng"], description="Form rộng, vai rơi. Muốn mặc ôm hơn thì chọn lùi một size."),
    dict(id="p3", name="Sơ mi linen tay dài", category="so-mi", price=289000, salePrice=249000, shape="shirt", fill="#efe3cf",
         sizes=SIZES, colors=["Be", "Trắng"], description="Vải linen thoáng, hơi nhăn tự nhiên, nên giặt tay hoặc dùng túi giặt."),
    dict(id="p4", name="Sơ mi kẻ sọc", category="so-mi", price=259000, shape="shirt", fill="#cfe0ee",
         sizes=SIZES, colors=["Xanh nhạt"], description="Sọc xanh nhạt, cổ bẻ, mặc đóng thùng gọn gàng."),
    dict(id="p5", name="Quần jean ống suông", category="quan", price=349000, shape="pants", fill="#5d7ea6",
         sizes=SIZES, colors=["Xanh đậm", "Xanh nhạt"], description="Jean co giãn nhẹ, lưng cao, ống suông dài chạm mắt cá."),
    dict(id="p6", name="Quần short kaki", category="quan", price=189000, shape="shorts", fill="#c8b48e",
         sizes=SIZES, colors=["Be", "Đen"], description="Kaki mềm, dài trên gối, có túi hai bên."),
    dict(id="p7", name="Váy midi hoa nhí", category="vay", price=329000, salePrice=279000, shape="dress", fill="#f1b6bd",
         sizes=["S", "M", "L"], colors=["Hồng"], description="Voan hai lớp, có lót, dây buộc eo điều chỉnh được."),
    dict(id="p8", name="Túi tote canvas", category="phu-kien", price=129000, shape="bag", fill="#e9dcc3",
         sizes=[], colors=["Kem", "Đen"], description="Canvas dày, có túi nhỏ bên trong, đựng vừa laptop 13 inch."),
]

BANNERS = [
    {"title": "Bộ sưu tập Thu", "subtitle": "Linen, cotton, màu đất dễ phối", "bg": "#efe3cf", "fg": "#5b4630"},
    {"title": "Freeship đơn từ 399k", "subtitle": "Nội thành, đến hết tháng", "bg": "#dbe7f0", "fg": "#2c4a63"},
    {"title": "Không vừa size?", "subtitle": "Đổi size miễn phí trong 7 ngày", "bg": "#f6dfe1", "fg": "#7a2f3a"},
]

LOGO = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#9a5b2b"/>'
    '<path d="M20 22 L28 18 Q32 22 36 18 L44 22 L50 32 L44 35 L42 32 L42 48 L22 48 L22 32 L20 35 L14 32 Z" '
    'fill="#fff4e8" stroke="#fff4e8" stroke-width="2" stroke-linejoin="round"/></svg>'
)


def main():
    products = []
    for p in PRODUCTS:
        item = {k: v for k, v in p.items() if k not in ("shape", "fill")}
        item["image"] = garment(p["shape"], p["fill"])
        products.append(item)
    catalog = {
        "shop": {"name": "Tiệm Áo Gió", "giftWrapPrice": 15000, "sizeGuide": SIZE_GUIDE},
        "categories": CATEGORIES,
        "products": products,
        "banners": BANNERS,
    }
    (ROOT / "src/data/catalog.json").write_text(json.dumps(catalog, ensure_ascii=False, indent=2), encoding="utf-8")
    (ROOT / "src/assets/logo.svg").write_text(LOGO, encoding="utf-8")
    print(f"Đã tạo {len(CATEGORIES)} danh mục, {len(products)} sản phẩm, {len(BANNERS)} banner và logo")


if __name__ == "__main__":
    main()
