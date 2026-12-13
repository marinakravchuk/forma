import { useState } from 'react';
import { assets } from './assets';
import { store } from './store';
import { CATEGORIES } from './types';
import type { Product, Seller } from './types';
import { Icon, ProductImage, EmptyState, money } from './ui';

type Toast = (message:string,type?:'success'|'error')=>void;
const href = (category='',query='',sort='') => '#/catalog?' + new URLSearchParams(Object.fromEntries(Object.entries({category,q:query,sort}).filter(([,v])=>v))).toString();

export function ProductCard({product,toast}:{product:Product;toast:Toast}) {
  const saved=store.wishlistIds().includes(product.id);
  const seller=store.seller(product.sellerId);
  const colors=[...new Map(product.variants.map(v=>[v.color,v.colorHex])).entries()];
  return <article className="product-card" data-testid="product-card" data-product-id={product.id}>
    <div className="product-card-visual">
      <a href={'#/product/'+product.id} className="product-image-link" aria-label={'View product: '+product.name}>
        <ProductImage imageKey={product.imageKey}/>
      </a>
      {product.badge && <span className="product-tag">{product.badge}</span>}
      <button data-testid={`favourite-${product.id}`} className={'favorite-button '+(saved?'selected':'')} aria-label={(saved?'Remove from favourites: ':'Add to favourites: ')+product.name} aria-pressed={saved} onClick={async ()=>{
        try { await store.toggleWishlist(product.id); toast(saved?'Removed from favourites':'Saved to favourites'); }
        catch(error) { toast(error instanceof Error?error.message:'Could not save','error'); }
      }}><Icon name="heart" size={18}/></button>
      <a data-testid={'catalog-open-'+product.id} href={'#/product/'+product.id} className="card-shop-button">Choose size <Icon name="plus" size={17}/></a>
    </div>
    <div className="product-card-meta"><a href={'#/shop/'+product.sellerId}>{seller?.name}</a><span>{product.category}</span></div>
    <div className="product-card-title"><a data-testid="product-name" href={'#/product/'+product.id}>{product.name}</a><strong>{money(product.price)}</strong></div>
    <div className="product-card-colors" aria-label={'Colours: '+colors.map(([name])=>name).join(', ')}>{colors.map(([name,color])=><span key={name} title={name} style={{background:color}}/>)}<small>{[...new Set(product.variants.map(v=>v.size))].join(' / ')}</small></div>
  </article>;
}
export function ProductGrid({products,toast}:{products:Product[];toast:Toast}) {
  return <div className="products-grid">{products.map(product=><ProductCard key={product.id} product={product} toast={toast}/>)}</div>;
}
function BrandCard({seller}:{seller:Seller}) {
  return <a className="brand-card" href={'#/shop/'+seller.id}><div className="brand-card-top"><span>Independent brand</span><Icon name="store" size={17}/></div><h3>{seller.name}</h3><p>{seller.description}</p><div className="brand-card-bottom"><span>{seller.city}</span><span>{store.products({sellerId:seller.id}).length} items</span></div></a>;
}
export function HomePage({toast}:{toast:Toast}) {
  const featuredKeys=['abstract-shirt','basic-tee','brown-print-tee','racers-tee'];
  const all=store.products();
  const featured=featuredKeys.map(key=>all.find(p=>p.imageKey===key)).filter((p):p is Product=>Boolean(p));
  const editorial=['camouflage-tee','white-outfit','oversized-tee'].map(key=>all.find(p=>p.imageKey===key)).filter((p):p is Product=>Boolean(p));
  const whiteProduct=all.find(p=>p.imageKey==='white-outfit');
  return <>
    <section className="fashion-hero container">
      <div className="hero-note"><span>Independent brands.<br/>One wardrobe.</span><span>Collection / 2026</span></div>
      <div className="hero-composition">
        <div className="hero-copy"><span className="eyebrow">NEW SEASON. YOUR STORY.</span><h1>A NEW<br/>SHAPE<br/><span>FOR TODAY.</span></h1><p>Clothes that feel like you.<br/>Discover collections from independent labels.</p><a className="button primary" href="#/catalog">Shop the collection</a><div className="hero-index"><span>{store.sellers().length} brands</span><span>{all.length} pieces in the collection</span></div></div>
        <a className="hero-photo hero-white" href={whiteProduct?'#/product/'+whiteProduct.id:'#/catalog'} aria-label="Shop the white shirt"><img src={assets.heroWhite} alt="White outfit from FORMA"/><span className="hero-photo-label">COME AS YOU ARE</span></a>
        <a className="hero-photo hero-black" href="#/catalog?category=T-shirts" aria-label="Shop T-shirts"><img src={assets.heroBlack} alt="Black graphic tee"/><span className="hero-photo-label">EVERYDAY REDEFINED</span></a>
      </div>
    </section>
    <section className="collection-section container">
      <div className="section-heading"><div><span className="eyebrow">IN FOCUS</span><h2>NEW IN.<br/>ALREADY LOVED.</h2></div><a className="underlined" href="#/catalog?sort=newest">All new arrivals</a></div>
      <ProductGrid products={featured.length?featured:all.slice(0,4)} toast={toast}/>
    </section>
    <section className="collection-section container">
      <div className="section-heading"><div><span className="eyebrow">PIECES THAT WORK TOGETHER</span><h2>YOUR STYLE.<br/>YOUR RULES.</h2></div><span className="section-description">Considered cuts.<br/>Room to change.</span></div>
      <div className="category-nav"><a className="active" href="#/catalog">All</a>{CATEGORIES.map(category=><a href={href(category)} key={category}>{category}</a>)}</div>
      <div className="products-grid editorial-products">{editorial.map(product=><ProductCard key={product.id} product={product} toast={toast}/>)}</div>
      <div className="section-center"><a className="button secondary" href="#/catalog">Browse all</a></div>
    </section>
    <section className="brands-section"><div className="container"><div className="section-heading"><div><span className="eyebrow">IT STARTS WITH THE DETAILS</span><h2>BRANDS<br/>WITH CHARACTER.</h2></div><a href="#/brands" className="underlined">All brands</a></div><div className="brands-grid">{store.sellers().slice(0,4).map(seller=><BrandCard key={seller.id} seller={seller}/>)}</div></div></section>
    <section className="seller-invite container"><div><span className="eyebrow">FOR DESIGNERS</span><h2>YOUR BRAND.<br/>NEW POSSIBILITIES.</h2><p>Open a shop, add your first collection and meet your customers.</p></div><a className="button light" href="#/seller/overview">Open a shop</a></section>
  </>;
}
export function CatalogPage({params,toast,favorites=false,sellerId}:{params:URLSearchParams;toast:Toast;favorites?:boolean;sellerId?:string}) {
  const category=params.get('category')||'',query=params.get('q')||'',sort=params.get('sort')||'popular';
  const products=store.products({category,query,sort,favorites,sellerId});
  const seller=sellerId?store.seller(sellerId):null;
  if(sellerId&&!seller) return <div className="container"><EmptyState icon="store" title="Brand not found" description="Explore other shops FORMA."/></div>;
  const changeSort=(value:string)=>{
    const next=new URLSearchParams(params);next.set('sort',value);
    window.location.hash=(sellerId?'/shop/'+sellerId:favorites?'/wishlist':'/catalog')+'?'+next.toString();
  };
  return <div className="container page-container">
    <div className="breadcrumbs"><a href="#/">Home</a><span>/</span><span>{favorites?'Favourites':seller?.name||'Collection'}</span></div>
    <header className={'page-heading '+(seller?'store-heading':'')}><div><span className="eyebrow">{seller?'INDEPENDENT BRAND':favorites?'SAVE FOR LATER':'FIND YOUR STYLE'}</span><h1>{seller?.name|| (favorites?'FAVOURITES.':query?'SEARCH RESULTS.':category?category.toLocaleUpperCase():'COLLECTION.')}</h1><p>{seller?.description || (query?'Results for «'+query+'»':favorites?'Pieces worth coming back to.':'Independent labels for one wardrobe.')}</p></div>{seller&&<div className="store-location"><Icon name="pin" size={18}/>{seller.city}<span className="badge">Demo brand</span></div>}</header>
    <div className="catalog-controls"><div className="category-tabs"><a className={!category?'selected':''} href={sellerId?'#/shop/'+sellerId+'?'+new URLSearchParams({q:query,sort}):favorites?'#/wishlist?sort='+sort:href('',query,sort)}>All pieces</a>{!favorites&&CATEGORIES.map(c=><a data-testid={`catalog-category-${c.toLowerCase().replaceAll(" ", "-")}`} className={category===c?'selected':''} key={c} href={sellerId?'#/shop/'+sellerId+'?'+new URLSearchParams({category:c,q:query,sort}):href(c,query,sort)}>{c}</a>)}</div><label className="sort-label"><span className="sr-only">Sort products</span><select data-testid="catalog-sort" value={sort} onChange={event=>changeSort(event.target.value)}><option value="popular">Featured</option><option value="newest">Newest first</option><option value="price-asc">Price low to high</option><option value="price-desc">Price high to low</option></select></label></div>
    <p data-testid="catalog-count" className="catalog-count">{products.length} {products.length === 1 ? 'piece' : 'pieces'} in the collection</p>
    {products.length?<ProductGrid products={products} toast={toast}/>:<EmptyState icon={favorites?'heart':'search'} title={favorites?'Your favourites will appear here':'No matches found'} description={favorites?'Tap the heart on a piece you like.':'Try a different search or category.'}/>}
  </div>;
}
export function BrandsPage(){
  return <div className="container page-container"><header className="page-heading"><span className="eyebrow">MEET THE BRANDS</span><h1>INDEPENDENT.<br/>DISTINCT.</h1><p>Each label has its own take on everyday dressing. Find yours.</p></header><div className="brands-grid">{store.sellers().map(seller=><BrandCard key={seller.id} seller={seller}/>)}</div></div>;
}
export function ProductPage({id,toast,onCart}:{id:string;toast:Toast;onCart:()=>void}){
  const product=store.product(id);
  const initial=product?.variants.find(v=>v.stock>0)||product?.variants[0];
  const [color,setColor]=useState(initial?.color||'');
  const [size,setSize]=useState(initial?.size||'');
  const [quantity,setQuantity]=useState(1);
  if(!product||!product.active) return <div className="container"><EmptyState icon="package" title="This piece is unavailable" description="Explore other pieces in the collection."/></div>;
  const seller=store.seller(product.sellerId);
  const colors=[...new Map(product.variants.map(v=>[v.color,v.colorHex])).entries()];
  const sizes=[...new Set(product.variants.filter(v=>v.color===color).map(v=>v.size))];
  const variant=product.variants.find(v=>v.color===color&&v.size===size);
  const saved=store.wishlistIds().includes(id);
  const selectColor=(next:string)=>{
    setColor(next);setQuantity(1);
    const variants=product.variants.filter(v=>v.color===next);
    if(!variants.find(v=>v.size===size&&v.stock>0)) setSize((variants.find(v=>v.stock>0)||variants[0])?.size||'');
  };
  const add=async ()=>{
    if(!variant) return toast('Choose a size and colour','error');
    try{await store.addToCart(id,variant.id,quantity);toast('Added to bag');onCart();}
    catch(error){toast(error instanceof Error?error.message:'Could not add item','error');}
  };
  return <div className="container page-container">
    <div className="breadcrumbs"><a href="#/">Home</a><span>/</span><a href={href(product.category)}>{product.category}</a><span>/</span><span>{product.name}</span></div>
    <section className="product-detail">
      <div className="product-detail-photo"><ProductImage imageKey={product.imageKey} alt={product.name}/>{product.badge&&<span className="product-tag">{product.badge}</span>}</div>
      <div className="product-detail-copy"><a className="product-brand" href={'#/shop/'+product.sellerId}>{seller?.name}<Icon name="store" size={15}/></a><h1 data-testid="product-heading">{product.name}</h1><div data-testid="product-price" className="detail-price">{money(product.price)}</div><p className="product-description">{product.description}</p>
        <div className="variant-group"><div className="variant-label">Colour <strong>{color}</strong></div><div className="color-options">{colors.map(([name,hex])=><button data-testid={`product-colour-${name}`} key={name} className={color===name?'selected':''} title={name} aria-label={'Colour: '+name} aria-pressed={color===name} onClick={()=>selectColor(name)}><span style={{background:hex}}/></button>)}</div></div>
        <div className="variant-group"><div className="variant-label">Size <strong>{size}</strong></div><div className="size-options">{sizes.map(s=>{
          const v=product.variants.find(item=>item.color===color&&item.size===s);
          return <button data-testid={`product-size-${s}`} key={s} disabled={!v?.stock} className={size===s?'selected':''} aria-label={'Size '+s+(v?.stock?'':' — out of stock')} aria-pressed={size===s} onClick={()=>{setSize(s);setQuantity(1);}}>{s}</button>;
        })}</div></div>
        <p data-testid="product-stock" className="stock-status">{variant?.stock?'In stock: '+variant.stock+' pcs.':'This option is sold out'}</p>
        <div className="product-actions"><div className="quantity"><button aria-label="Decrease quantity" disabled={quantity<=1} onClick={()=>setQuantity(q=>Math.max(1,q-1))}><Icon name="minus" size={16}/></button><span>{quantity}</span><button aria-label="Increase quantity" disabled={!variant||quantity>=variant.stock} onClick={()=>setQuantity(q=>q+1)}><Icon name="plus" size={16}/></button></div><button data-testid="product-add-to-bag" className="button primary" disabled={!variant?.stock} onClick={add}>Add to bag</button><button data-testid="product-favourite" className={'icon-button detail-favorite '+(saved?'selected':'')} aria-label={saved?'Remove from favourites':'Add to favourites'} aria-pressed={saved} onClick={async ()=>{try {await store.toggleWishlist(id);toast(saved?'Removed from favourites':'Saved to favourites');} catch(error) {toast(error instanceof Error ? error.message : 'Could not save', 'error');}}}><Icon name="heart" size={22}/></button></div>
        <div className="product-information"><details open><summary>Details and fit <Icon name="plus" size={16}/></summary><p>{product.description} Sizes and colours are sample options for this demo collection.</p></details><details><summary>Delivery and payment <Icon name="plus" size={16}/></summary><p>Delivery — {money(590)}, from {money(12000)} free. Pickup is available. No card details or real payment required.</p></details></div>
      </div>
    </section>
    <section className="related-section"><div className="section-heading"><h2>YOU MAY<br/>ALSO LIKE.</h2><a className="underlined" href={href(product.category)}>Shop category</a></div><ProductGrid products={store.products({category:product.category}).filter(p=>p.id!==id).slice(0,4)} toast={toast}/></section>
  </div>;
}
export function AboutPage(){
  return <article className="container about-page"><span className="eyebrow">ABOUT FORMA</span><h1>CLOTHES.<br/>PEOPLE.<br/>CHARACTER.</h1><p className="about-lead">FORMA — a demo marketplace for independent fashion brands. Explore it as a buyer or a seller.</p><div className="about-columns"><section><h2>For buyers</h2><p>Choose a size and colour, mix brands in one bag, place a demo order and track it.</p></section><section><h2>For sellers</h2><p>Open a shop, add a collection, manage stock and orders, and review sales.</p></section></div><div className="demo-explanation"><h2>Explore the demo</h2><p>Brands, accounts and orders are fictional. No charges or shipments are made. Your demo data is separate from other visitors. In the local site, it lasts until the server restarts or your session expires. The offline preview saves data in this browser.</p><p>The collection uses AI-generated imagery created for FORMA. Try a demo account or sign up with fictional details.</p><a href="#/catalog" className="button primary">Explore the collection</a></div></article>;
}
