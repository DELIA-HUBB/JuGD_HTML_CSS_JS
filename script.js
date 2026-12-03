(() => {
  const products = window.JUGD_PRODUCTS || [];
  const cart = [];
  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
  const money = value => new Intl.NumberFormat("es-AR", {style:"currency",currency:"ARS",maximumFractionDigits:0}).format(value);
  let toastTimer;

  function showToast(message) {
    const toast = $("#toast"); toast.textContent = message; toast.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  }
  function productCard(p) {
    return `<article class="product-card" data-product="${p.id}">
      <div class="product-image-wrap">
        <img class="product-image ${p.fit === "contain" ? "contain" : ""}" src="assets/${p.image}" alt="${p.name}" loading="lazy" onerror="this.style.display='none';this.parentElement.classList.add('image-missing')">
        ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ""}
      </div>
      <div class="product-info"><div><h3>${p.name}</h3><div class="price-line"><span class="price">${money(p.price)}</span>${p.oldPrice ? `<span class="old-price">${money(p.oldPrice)}</span>` : ""}</div></div>
        <div class="sizes" aria-label="Seleccionar talle">${p.sizes.map((s,i)=>`<button class="size-btn ${i===0?'selected':''}" type="button" data-size="${s}">${s}</button>`).join("")}</div>
        <button class="add-btn" type="button" data-add="${p.id}">＋ Agregar al carrito</button>
      </div></article>`;
  }
  function renderCatalog() {
    const offers = products.filter(p=>p.oldPrice);
    $("#offers-track").innerHTML = offers.map(productCard).join("");
    ["mujer","hombre","accesorios"].forEach(cat => {
      $("#products-"+cat).innerHTML = products.filter(p=>p.category===cat).map(productCard).join("");
    });
  }
  function cartCount(){return cart.reduce((n,l)=>n+l.qty,0)}
  function cartTotal(){return cart.reduce((n,l)=>n+l.qty*l.product.price,0)}
  function updateCount(){ $("#cart-count").textContent=cartCount(); }
  function openCart(){ $("#cart-overlay").classList.add("open"); $("#cart-overlay").setAttribute("aria-hidden","false"); renderCart(); document.body.style.overflow="hidden"; }
  function closeCart(){ $("#cart-overlay").classList.remove("open"); $("#cart-overlay").setAttribute("aria-hidden","true"); document.body.style.overflow=""; }
  function addToCart(id, size) {
    const product=products.find(p=>p.id===id); if(!product)return;
    const key=id+"-"+size; const found=cart.find(l=>l.key===key);
    if(found)found.qty++; else cart.push({key,product,size,qty:1});
    updateCount(); openCart(); showToast("Producto agregado al carrito");
  }
  function renderCart() {
    const view=$("#cart-view"); $("#drawer-title").textContent=`Tu carrito (${cartCount()})`;
    if(!cart.length){view.innerHTML='<div class="empty-cart">Todavía no agregaste productos.<br><br><a class="outline-btn" href="#ofertas" id="continue-shopping">Ver ofertas</a></div>';return;}
    view.innerHTML=`<div class="cart-lines">${cart.map(l=>`<div class="cart-line">
      <img class="cart-thumb" src="assets/${l.product.image}" alt="${l.product.name}" onerror="this.style.visibility='hidden'">
      <div><h3>${l.product.name}</h3><p>Talle ${l.size}</p><p class="line-price">${money(l.product.price*l.qty)}</p>
      <div class="qty-row"><button type="button" data-qty="${l.key}" data-change="-1" aria-label="Quitar una unidad">−</button><b>${l.qty}</b><button type="button" data-qty="${l.key}" data-change="1" aria-label="Agregar una unidad">＋</button><button class="remove" type="button" data-remove="${l.key}">Eliminar</button></div></div>
      </div>`).join("")}</div><div class="cart-summary"><div class="total-row"><span>Total</span><strong>${money(cartTotal())}</strong></div><button id="checkout-btn" class="primary-btn full-btn">Finalizar compra</button></div>`;
  }
  function renderCheckout(){
    $("#drawer-title").textContent="Datos de envío";
    $("#cart-view").innerHTML=`<form id="checkout-form" class="checkout-form">
      <label>Nombre y apellido<input name="nombre" required autocomplete="name"></label>
      <label>Email<input name="email" type="email" required autocomplete="email"></label>
      <label>Dirección<input name="direccion" required autocomplete="street-address"></label>
      <label>Ciudad<input name="ciudad" required autocomplete="address-level2"></label>
      <div class="total-row"><span>Total a pagar</span><strong>${money(cartTotal())}</strong></div>
      <button class="primary-btn full-btn" type="submit">Confirmar pedido</button><button class="outline-btn full-btn" type="button" id="back-cart">Volver al carrito</button>
      <small style="color:var(--muted);line-height:1.5">Esta versión es una demostración: no procesa pagos ni envía pedidos a una tienda.</small>
    </form>`;
  }
  document.addEventListener("click", e=>{
    const sizeBtn=e.target.closest("[data-size]");
    if(sizeBtn){const card=sizeBtn.closest(".product-card");$$("[data-size]",card).forEach(b=>b.classList.remove("selected"));sizeBtn.classList.add("selected");return;}
    const add=e.target.closest("[data-add]");
    if(add){const card=add.closest(".product-card");const size=$(".size-btn.selected",card)?.dataset.size||"Único";addToCart(add.dataset.add,size);return;}
    const qty=e.target.closest("[data-qty]");
    if(qty){const line=cart.find(l=>l.key===qty.dataset.qty);if(line){line.qty+=Number(qty.dataset.change);if(line.qty<=0)cart.splice(cart.indexOf(line),1);}updateCount();renderCart();return;}
    const remove=e.target.closest("[data-remove]");
    if(remove){const i=cart.findIndex(l=>l.key===remove.dataset.remove);if(i>=0)cart.splice(i,1);updateCount();renderCart();return;}
    if(e.target.closest(".cart-open"))openCart();
    if(e.target.id==="close-cart"||e.target.id==="overlay-close")closeCart();
    if(e.target.id==="checkout-btn")renderCheckout();
    if(e.target.id==="back-cart")renderCart();
    if(e.target.id==="continue-shopping"){closeCart();}
    if(e.target.closest("#menu-toggle"))$("#mobile-nav").classList.toggle("open");
    if(e.target.closest("#mobile-nav a"))$("#mobile-nav").classList.remove("open");
  });
  $("#prev-offers").addEventListener("click",()=>$("#offers-track").scrollBy({left:-$("#offers-track").clientWidth*.8,behavior:"smooth"}));
  $("#next-offers").addEventListener("click",()=>$("#offers-track").scrollBy({left:$("#offers-track").clientWidth*.8,behavior:"smooth"}));
  document.addEventListener("submit",e=>{
    if(e.target.id==="checkout-form"){e.preventDefault();$("#drawer-title").textContent="Compra confirmada";$("#cart-view").innerHTML='<div class="success-view"><div class="success-icon">✓</div><h2>¡Gracias por tu compra!</h2><p style="color:var(--muted)">Este es un pedido de prueba. No se realizó ningún cobro ni se envió un pedido real.</p><button id="finish-shopping" class="primary-btn full-btn">Seguir comprando</button></div>';cart.length=0;updateCount();}
  });
  document.addEventListener("click",e=>{if(e.target.id==="finish-shopping")closeCart();});
  const video=$("#hero-video"); video.addEventListener("error",()=>{$("#video-fallback").style.display="flex";video.style.visibility="hidden";});
  $("#year").textContent=new Date().getFullYear();
  renderCatalog();
})();