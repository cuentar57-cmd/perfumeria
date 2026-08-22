const products = [
  {id:1,name:"Velvet Bloom",brand:"Maison Élitaire",category:"Mujer",price:118900,oldPrice:139900,badge:"-15%",notes:["rosa","peonía","almizcle"],description:"Floral elegante, luminoso y moderno. Ideal para todos los días y ocasiones especiales.",image:"https://images.unsplash.com/photo-1547887538-e3a2f32cb1cc?auto=format&fit=crop&w=900&q=85"},
  {id:2,name:"Noir Intense",brand:"Atelier 23",category:"Hombre",price:132500,badge:"NUEVO",notes:["ámbar","cedro","pimienta"],description:"Una fragancia profunda y refinada, con salida especiada y fondo cálido amaderado.",image:"https://images.unsplash.com/photo-1595425959632-34f2822322ce?auto=format&fit=crop&w=900&q=85"},
  {id:3,name:"Santal 08",brand:"Obscura",category:"Unisex",price:149900,notes:["sándalo","iris","cuero"],description:"Minimalista y sofisticado. Un perfume seco, cremoso y envolvente de gran presencia.",image:"https://images.unsplash.com/photo-1610461888750-10bfc601b874?auto=format&fit=crop&w=900&q=85"},
  {id:4,name:"Vanille Absolue",brand:"Lumière",category:"Mujer",price:126800,badge:"BEST SELLER",notes:["vainilla","jazmín","benjuí"],description:"Vainilla refinada y adictiva, equilibrada con flores blancas y un fondo balsámico.",image:"https://images.unsplash.com/photo-1590156118431-7f99a4c04f62?auto=format&fit=crop&w=900&q=85"},
  {id:5,name:"Ocean Vetiver",brand:"Maison Élitaire",category:"Hombre",price:112000,oldPrice:124000,badge:"-10%",notes:["vetiver","bergamota","sal marina"],description:"Fresco, limpio y versátil. Perfecto para clima cálido, oficina o uso diario.",image:"https://images.unsplash.com/photo-1616604847462-ad9c15c4f2ba?auto=format&fit=crop&w=900&q=85"},
  {id:6,name:"Ambre Nuit",brand:"Atelier 23",category:"Unisex",price:158700,badge:"EXCLUSIVO",notes:["ámbar","incienso","vainilla"],description:"Oscuro, resinoso y elegante. Una fragancia nocturna con gran persistencia.",image:"https://images.unsplash.com/photo-1563170351-be82bc888aa4?auto=format&fit=crop&w=900&q=85"},
  {id:7,name:"Fleur Blanche",brand:"Lumière",category:"Mujer",price:104900,notes:["gardenia","neroli","musk"],description:"Blanco, floral y delicado; transmite limpieza, suavidad y una elegancia atemporal.",image:"https://images.unsplash.com/photo-1616949755610-8c9bbc08f138?auto=format&fit=crop&w=900&q=85"},
  {id:8,name:"Bois Épicé",brand:"Obscura",category:"Hombre",price:141500,badge:"NUEVO",notes:["tabaco","canela","madera"],description:"Cálido y especiado, con carácter marcado y una base amaderada de larga duración.",image:"https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=900&q=85"}
];

const money = n => new Intl.NumberFormat("es-AR",{style:"currency",currency:"ARS",maximumFractionDigits:0}).format(n);
let cart = JSON.parse(localStorage.getItem("eliteCart") || "[]");
let category = "Todos";
let sortBy = "featured";
let searchTerm = "";

const $ = s => document.querySelector(s);
const productGrid = $("#productGrid");
const toast = $("#toast");

function showToast(msg){
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(window.__toast);
  window.__toast = setTimeout(()=>toast.classList.remove("show"),2200);
}

function filteredProducts(){
  let list = [...products].filter(p => category==="Todos" || p.category===category);
  if(searchTerm){
    const s = searchTerm.toLowerCase();
    list = list.filter(p => [p.name,p.brand,p.category,p.description,...p.notes].join(" ").toLowerCase().includes(s));
  }
  if(sortBy==="price-asc") list.sort((a,b)=>a.price-b.price);
  if(sortBy==="price-desc") list.sort((a,b)=>b.price-a.price);
  if(sortBy==="name") list.sort((a,b)=>a.name.localeCompare(b.name));
  return list;
}

function renderProducts(){
  const list = filteredProducts();
  productGrid.innerHTML = list.map(p=>`
    <article class="product-card">
      <div class="product-image">
        ${p.badge ? `<span class="badge ${p.badge.includes("%")?"sale":""}">${p.badge}</span>`:""}
        <button class="wish-btn" onclick="wish(${p.id})" aria-label="Favorito">♡</button>
        <img loading="lazy" src="${p.image}" alt="${p.name}">
      </div>
      <div class="product-info">
        <div class="product-meta">${p.brand} · ${p.category}</div>
        <h3>${p.name}</h3>
        <div class="product-notes">${p.notes.join(" · ")}</div>
        <div class="price-row">
          <span class="price">${money(p.price)}</span>
          ${p.oldPrice?`<span class="old-price">${money(p.oldPrice)}</span>`:""}
        </div>
        <div class="product-actions">
          <button class="add-btn" onclick="addToCart(${p.id})">Agregar al carrito</button>
          <button class="detail-btn" onclick="openProduct(${p.id})">Ver</button>
        </div>
      </div>
    </article>`).join("");
  $("#emptyState").classList.toggle("hidden", list.length>0);
  $("#activeSearch").textContent = searchTerm ? `Resultados para “${searchTerm}” · ${list.length} producto${list.length===1?"":"s"}` : "";
}

function saveCart(){ localStorage.setItem("eliteCart",JSON.stringify(cart)); renderCart(); }

function addToCart(id){
  const item = cart.find(i=>i.id===id);
  if(item) item.qty += 1; else cart.push({id,qty:1});
  saveCart();
  showToast("Producto agregado al carrito");
}

function changeQty(id,delta){
  const item=cart.find(i=>i.id===id);
  if(!item)return;
  item.qty+=delta;
  if(item.qty<=0) cart=cart.filter(i=>i.id!==id);
  saveCart();
}
function removeItem(id){ cart=cart.filter(i=>i.id!==id); saveCart(); }

function renderCart(){
  const items = cart.map(i=>({...products.find(p=>p.id===i.id),qty:i.qty})).filter(Boolean);
  const count = items.reduce((a,b)=>a+b.qty,0);
  const subtotal = items.reduce((a,b)=>a+b.price*b.qty,0);
  $("#cartCount").textContent=count;
  $("#cartItems").innerHTML=items.map(i=>`
    <div class="cart-item">
      <img src="${i.image}" alt="${i.name}">
      <div>
        <small>${i.brand}</small>
        <h4>${i.name}</h4>
        <strong>${money(i.price)}</strong>
        <div class="qty">
          <button onclick="changeQty(${i.id},-1)">−</button>
          <span>${i.qty}</span>
          <button onclick="changeQty(${i.id},1)">+</button>
        </div>
      </div>
      <button class="remove-btn" onclick="removeItem(${i.id})">Quitar</button>
    </div>`).join("");
  $("#cartEmpty").classList.toggle("hidden",items.length>0);
  $("#cartSummary").classList.toggle("hidden",items.length===0);
  $("#cartSubtotal").textContent=money(subtotal);
  $("#cartTotal").textContent=money(subtotal);
  $("#checkoutTotal").textContent=money(subtotal);
}

function openCart(){
  $("#cartDrawer").classList.add("open");
  $("#drawerBackdrop").classList.remove("hidden");
  $("#cartDrawer").setAttribute("aria-hidden","false");
  document.body.classList.add("no-scroll");
}
function closeCart(){
  $("#cartDrawer").classList.remove("open");
  $("#drawerBackdrop").classList.add("hidden");
  $("#cartDrawer").setAttribute("aria-hidden","true");
  document.body.classList.remove("no-scroll");
}

function wish(id){
  const p=products.find(x=>x.id===id);
  showToast(`${p.name} guardado en favoritos`);
}

function openProduct(id){
  const p=products.find(x=>x.id===id);
  $("#productModalCard").innerHTML=`
    <button class="close-btn modal-close" onclick="closeProduct()">×</button>
    <div class="product-modal-grid">
      <div class="product-modal-image"><img src="${p.image}" alt="${p.name}"></div>
      <div class="product-modal-info">
        <p class="eyebrow dark">${p.brand} · ${p.category}</p>
        <h2>${p.name}</h2>
        <p class="modal-notes">${p.description}</p>
        <div class="note-pills">${p.notes.map(n=>`<span>${n}</span>`).join("")}</div>
        <div class="modal-price">${money(p.price)} ${p.oldPrice?`<span class="old-price">${money(p.oldPrice)}</span>`:""}</div>
        <div class="modal-actions">
          <button class="modal-add" onclick="addToCart(${p.id});closeProduct();openCart()">Agregar al carrito</button>
          <button onclick="closeProduct()">Seguir viendo</button>
        </div>
      </div>
    </div>`;
  $("#productModal").classList.remove("hidden");
  document.body.classList.add("no-scroll");
}
function closeProduct(){ $("#productModal").classList.add("hidden"); document.body.classList.remove("no-scroll"); }

function openCheckout(){
  if(!cart.length)return;
  closeCart();
  $("#checkoutModal").classList.remove("hidden");
  document.body.classList.add("no-scroll");
}
function closeCheckout(){ $("#checkoutModal").classList.add("hidden"); document.body.classList.remove("no-scroll"); }

$("#checkoutForm").addEventListener("submit",e=>{
  e.preventDefault();
  const data=new FormData(e.target);
  const order="EL-"+Date.now().toString().slice(-6);
  alert(`¡Pedido confirmado!\n\nNúmero: ${order}\nCliente: ${data.get("name")}\n\nEn una tienda real, acá se conecta Mercado Pago / tarjeta y se guarda el pedido en una base de datos.`);
  cart=[]; saveCart(); e.target.reset(); closeCheckout();
});

$("#categoryFilter").addEventListener("change",e=>{category=e.target.value;renderProducts()});
$("#sortFilter").addEventListener("change",e=>{sortBy=e.target.value;renderProducts()});
document.querySelectorAll("[data-category-link]").forEach(a=>a.addEventListener("click",()=>{
  category=a.dataset.categoryLink;
  $("#categoryFilter").value=category;
  renderProducts();
}));

$("#cartBtn").onclick=openCart; $("#closeCart").onclick=closeCart; $("#drawerBackdrop").onclick=closeCart;
$("#checkoutBtn").onclick=openCheckout; $("#closeCheckout").onclick=closeCheckout;
$("#productModal").addEventListener("click",e=>{if(e.target.id==="productModal")closeProduct()});
$("#checkoutModal").addEventListener("click",e=>{if(e.target.id==="checkoutModal")closeCheckout()});

$("#searchBtn").onclick=()=>{ $("#searchOverlay").classList.remove("hidden"); setTimeout(()=>$("#searchInput").focus(),50); document.body.classList.add("no-scroll"); };
$("#closeSearch").onclick=()=>{ $("#searchOverlay").classList.add("hidden"); document.body.classList.remove("no-scroll"); };
function doSearch(value){
  searchTerm=value.trim();
  $("#searchOverlay").classList.add("hidden");
  document.body.classList.remove("no-scroll");
  renderProducts();
  document.querySelector("#catalogo").scrollIntoView({behavior:"smooth"});
}
$("#searchSubmit").onclick=()=>doSearch($("#searchInput").value);
$("#searchInput").addEventListener("keydown",e=>{if(e.key==="Enter")doSearch(e.target.value)});
document.querySelectorAll("[data-search]").forEach(b=>b.onclick=()=>doSearch(b.dataset.search));

$("#menuBtn").onclick=()=>$("#mainNav").classList.toggle("open");
$("#mainNav").querySelectorAll("a").forEach(a=>a.onclick=()=>$("#mainNav").classList.remove("open"));

$("#newsletterForm").addEventListener("submit",e=>{
  e.preventDefault();
  showToast("¡Listo! Te registraste con 10% OFF.");
  e.target.reset();
});
$("#advisorBtn").onclick=()=>window.open("https://wa.me/5491112345678?text=Hola%2C%20quiero%20asesoramiento%20para%20elegir%20un%20perfume","_blank");

document.querySelectorAll("[data-info]").forEach(a=>a.onclick=e=>{
  e.preventDefault();
  const texts={
    envios:"Envíos: configurá Andreani, Correo Argentino, OCA o logística propia en la versión productiva.",
    cambios:"Cambios: esta demo contempla la sección. Podés reemplazarla por tu política comercial real.",
    pagos:"Pagos: el checkout está listo para conectar Mercado Pago, MODO o una pasarela bancaria."
  };
  alert(texts[a.dataset.info]);
});

document.addEventListener("keydown",e=>{
  if(e.key==="Escape"){closeCart();closeProduct();closeCheckout();$("#searchOverlay").classList.add("hidden");document.body.classList.remove("no-scroll")}
});

renderProducts();
renderCart();
