const productsData = [
  { id: 'p1', title: 'Camisa de time', price: 199.99, category: 'male', img: 'camisa.webp' },
  { id: 'p2', title: 'Camisa de time', price: 199.99, category: 'male', img: 'camisa2.webp' },
  { id: 'p3', title: 'Camisa de time', price: 199.99, category: 'male', img: 'camisa3.webp' },
  { id: 'p4', title: 'Vestido Casual Florido', price: 250.0, category: 'female', img: 'vestido.jpg' },
  { id: 'p5', title: 'Moletom Unissex Syna', price: 150.0, category: 'all', img: 'syna.jpeg' }
];

const qs = sel => document.querySelector(sel);
const qsa = sel => Array.from(document.querySelectorAll(sel));

let state = {
  user: null,
  cart: JSON.parse(localStorage.getItem('tadashi_cart') || '[]'),
  pointsByUser: JSON.parse(localStorage.getItem('tadashi_points') || '{}'),
  currentCategory: 'all'
};

function saveCart(){ localStorage.setItem('tadashi_cart', JSON.stringify(state.cart)); }
function savePoints(){ localStorage.setItem('tadashi_points', JSON.stringify(state.pointsByUser)); }

function renderProducts(){
  const wrap = qs('#products');
  wrap.innerHTML = '';
  const list = productsData.filter(p => state.currentCategory === 'all' || p.category === state.currentCategory || p.category === 'all');
  
  list.forEach(p => {
    const card = document.createElement('div');
    card.className = 'card';
    const img = document.createElement('img');

    if (p.img && p.img !== '') {
      img.src = p.img;
    }
    img.alt = p.title;

    const h = document.createElement('h3'); 
    h.textContent = p.title;
    
    const price = document.createElement('div'); 
    price.className = 'price'; 
    price.textContent = `R$ ${p.price.toFixed(2)}`;
    
    const meta = document.createElement('div'); 
    meta.className = 'meta';
    
    const btn = document.createElement('button'); 
    btn.className = 'primary'; 
    btn.textContent = 'Adicionar';
    btn.onclick = () => addToCart(p.id);
    
    meta.appendChild(price); 
    meta.appendChild(btn);
    
    card.appendChild(img); 
    card.appendChild(h); 
    card.appendChild(meta);
    
    wrap.appendChild(card);
  });
}

function updateHeader(){
  const pointsEl = qs('#points');
  const cartCount = qs('#cartCount');
  const avatarName = qs('#avatarName');
  const user = state.user;
  const pts = user ? (state.pointsByUser[user.email] || 0) : 0;
  pointsEl.textContent = pts;
  cartCount.textContent = state.cart.reduce((s,i)=>s+i.qty,0);
  avatarName.textContent = user ? (user.name || user.email.split('@')[0]) : 'Convidado';
}

function bumpCart(){
  const el = qs('.cart-count');
  el.classList.remove('bump');
  void el.offsetWidth;
  el.classList.add('bump');
}

function addToCart(productId){
  const p = productsData.find(x=>x.id===productId);
  const existing = state.cart.find(i=>i.id===productId);
  if(existing){ existing.qty += 1; } else { state.cart.push({ id: productId, qty: 1, title: p.title, price: p.price }); }
  saveCart();
  updateHeader();
  bumpCart();
}

function openCart(){ qs('#cartModal').classList.remove('hidden'); renderCart(); }
function closeCart(){ qs('#cartModal').classList.add('hidden'); }

function renderCart(){
  const list = qs('#cartList');
  list.innerHTML = '';
  let total = 0;
  state.cart.forEach(item=>{
    total += item.price * item.qty;
    const el = document.createElement('div');
    el.className = 'cart-item';
    el.innerHTML = `<div>${item.title} x${item.qty}</div><div>R$ ${ (item.price*item.qty).toFixed(2) } <button data-id="${item.id}" class="secondary small">-</button> <button data-id="${item.id}" class="secondary small">+</button></div>`;
    list.appendChild(el);
  });
  qs('#cartTotal').textContent = total.toFixed(2);
  qsa('.cart-item button').forEach(btn=>{
    const id = btn.dataset.id;
    btn.onclick = () => {
      const sign = btn.textContent === '-' ? -1 : 1;
      const it = state.cart.find(i=>i.id===id);
      if(!it) return;
      it.qty += sign;
      if(it.qty <= 0) state.cart = state.cart.filter(i=>i.id!==id);
      saveCart();
      renderCart();
      updateHeader();
    };
  });
}

function checkout(){
  if(!state.user){ alert('Faça login para finalizar a compra'); return; }
  if(state.cart.length === 0){ alert('Carrinho vazio'); return; }
  const total = state.cart.reduce((s,i)=>s + i.price * i.qty, 0);
  const earned = Math.floor(total / 10) * 5 + state.cart.length;
  const email = state.user.email;
  state.pointsByUser[email] = (state.pointsByUser[email] || 0) + earned;
  state.cart = [];
  saveCart();
  savePoints();
  updateHeader();
  closeCart();
  alert(`Compra finalizada! Você ganhou ${earned} pontos.`);
}

function openAuth(){ qs('#authModal').classList.remove('hidden'); }
function closeAuth(){ qs('#authModal').classList.add('hidden'); }

function login(email, pass){
  const users = JSON.parse(localStorage.getItem('tadashi_users') || '[]');
  const u = users.find(x=>x.email === email && x.pass === pass);
  if(!u) { alert('Credenciais inválidas'); return false; }
  state.user = { email: u.email, name: u.name || u.email.split('@')[0] };
  updateHeader();
  return true;
}

function register(email, pass){
  if(!email || !pass){ alert('Preencha email e senha'); return false; }
  const users = JSON.parse(localStorage.getItem('tadashi_users') || '[]');
  if(users.find(x=>x.email===email)){ alert('Usuário já existe'); return false; }
  users.push({ email, pass });
  localStorage.setItem('tadashi_users', JSON.stringify(users));
  state.pointsByUser[email] = state.pointsByUser[email] || 0;
  savePoints();
  state.user = { email, name: email.split('@')[0] };
  updateHeader();
  return true;
}

function attach(){
  renderProducts();
  updateHeader();

  qsa('.nav-btn').forEach(b=>{
    b.addEventListener('click', ()=> {
      state.currentCategory = b.dataset.cat;
      renderProducts();
    });
  });

  qs('#cartBtn').onclick = openCart;
  qs('#closeCart').onclick = closeCart;
  qs('#checkoutBtn').onclick = checkout;

  qs('#loginBtn').onclick = openAuth;
  qs('#closeAuth').onclick = closeAuth;

  qs('#loginSubmit').onclick = () => {
    const email = qs('#authEmail').value.trim();
    const pass = qs('#authPassword').value.trim();
    if(login(email, pass)) closeAuth();
  };
  qs('#registerSubmit').onclick = () => {
    const email = qs('#authEmail').value.trim();
    const pass = qs('#authPassword').value.trim();
    if(register(email, pass)) closeAuth();
  };

  document.addEventListener('keydown', e => {
    if(e.key === 'Escape'){ closeAuth(); closeCart(); }
  });
}

attach();
updateHeader();