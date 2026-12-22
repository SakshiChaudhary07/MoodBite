import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {api} from './api';
import './style.css';

const money=n=>'₹'+n.toLocaleString('en-IN');
function App(){
  const [moods,setMoods]=useState([]),[recipes,setRecipes]=useState([]);
  const [mood,setMood]=useState(''),[search,setSearch]=useState(''),[diet,setDiet]=useState('');
  const [loading,setLoading]=useState(true),[error,setError]=useState(''),[moodError,setMoodError]=useState(''),[retry,setRetry]=useState(0);
  const [session,setSession]=useState(null),[cart,setCart]=useState([]),[page,setPage]=useState('menu');
  const [selected,setSelected]=useState(null),[authMode,setAuthMode]=useState(''),[orders,setOrders]=useState([]);
  const [notice,setNotice]=useState(''),[orderBusy,setOrderBusy]=useState(false),[historyBusy,setHistoryBusy]=useState(false);
  useEffect(()=>{api('/moods').then(data=>{setMoods(data);setMoodError('');}).catch(()=>setMoodError('Could not load moods. Check the backend.'));},[retry]);
  useEffect(()=>{
    const controller=new AbortController();
    setLoading(true);setError('');
    const timer=setTimeout(()=>{
      const query=new URLSearchParams({mood,search,diet});
      api('/recipes?'+query,{signal:controller.signal}).then(setRecipes).catch(e=>{if(e.name!=='AbortError')setError(e.message==='Failed to fetch'?'Cannot connect to the backend. Start the API and try again.':e.message);}).finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    },250);
    return()=>{clearTimeout(timer);controller.abort();};
  },[mood,search,diet,retry]);
  useEffect(()=>{
    if(page!=='orders'||!session)return;
    const controller=new AbortController();setHistoryBusy(true);
    api('/orders',{token:session.token,signal:controller.signal}).then(setOrders).catch(e=>{
      if(e.name==='AbortError')return;
      setNotice(e.message);
      if(e.status===401){setSession(null);setOrders([]);setPage('menu');setAuthMode('login');}
    }).finally(()=>{if(!controller.signal.aborted)setHistoryBusy(false);});
    return()=>controller.abort();
  },[page,session]);
  const total=cart.reduce((sum,i)=>sum+i.price*i.quantity,0);
  const count=cart.reduce((sum,i)=>sum+i.quantity,0);
  function add(recipe){
    const existing=cart.find(i=>i._id===recipe._id);
    if(existing?.quantity>=10){setNotice('Maximum 10 of each item.');return;}
    if(!existing&&cart.length>=25){setNotice('Maximum 25 different items.');return;}
    setCart(prev=>prev.some(i=>i._id===recipe._id)?prev.map(i=>i._id===recipe._id?{...i,quantity:Math.min(10,i.quantity+1)}:i):prev.length<25?[...prev,{...recipe,quantity:1}]:prev);
    setNotice(recipe.name+' added to cart.');
  }
  function changeQty(id,delta){
    setCart(prev=>prev.map(i=>i._id===id?{...i,quantity:Math.min(10,i.quantity+delta)}:i).filter(i=>i.quantity>0));
  }
  function logout(){setSession(null);setCart([]);setOrders([]);setPage('menu');setNotice('Signed out.');}
  async function placeOrder(){
    if(!session){setAuthMode('login');return;}
    setOrderBusy(true);
    try{
      await api('/orders',{method:'POST',token:session.token,body:{items:cart.map(i=>({recipeId:i._id,quantity:i.quantity}))}});
      setCart([]);setNotice('Demo order placed successfully!');setPage('orders');
    }catch(e){setNotice(e.message);if(e.status===401){setSession(null);setAuthMode('login');}}
    finally{setOrderBusy(false);}
  }
  function go(to){setNotice('');if(to==='orders'&&!session){setAuthMode('login');return;}setPage(to);}
  return <>
    <header className="top"><div className="nav">
      <button className="brand" onClick={()=>go('menu')}> <span className="brand-icon">✳</span> MoodBite</button>
      <nav><button className={page==='menu'?'active':''} onClick={()=>go('menu')}>Explore</button><button className={page==='orders'?'active':''} onClick={()=>go('orders')}>Orders</button><button className={page==='cart'?'active':''} onClick={()=>go('cart')}>Cart <span className="count">{count}</span></button></nav>
      <div className="account">{session?<><span>Hi, {session.user.name}</span><button onClick={logout}>Sign out</button></>:<button className="primary" onClick={()=>setAuthMode('login')}>Sign in</button>}</div>
    </div></header>
    <main>
      {notice&&<div className="notice" role="status">{notice}<button aria-label="Dismiss message" onClick={()=>setNotice('')}>×</button></div>}
      {page==='menu'&&<>
        <section className="hero"><div><p className="eyebrow">GOOD FOOD. GOOD MOOD.</p><h1>What are you<br/>craving today?</h1><p>Pick how you're feeling and discover recipes and meals that fit your mood.</p></div><div className="hero-art" aria-hidden="true">🍜<span>✳</span></div></section>
        <section><h2>How are you feeling?</h2><p className="muted">Choose a mood to explore personalized suggestions.</p>
          <div className="mood-grid"><button className={'mood '+(!mood?'chosen':'')} onClick={()=>setMood('')}><span>🍴</span>All moods</button>{moods.map(m=><button key={m.name} title={m.description} className={'mood '+(mood===m.name?'chosen':'')} aria-pressed={mood===m.name} onClick={()=>setMood(m.name)}><span>{m.emoji}</span>{m.name}</button>)}</div>
          {moodError&&<p role="alert">{moodError} <button onClick={()=>setRetry(x=>x+1)}>Retry</button></p>}
        </section>
        <section>
          <div className="section-head"><div><h2>{mood?'Meals for a '+mood.toLowerCase()+' mood':'Explore the menu'}</h2><p className="muted">{loading?'Loading meals…':error?'Menu unavailable':recipes.length+' delicious options'}</p></div><div className="filter"><input aria-label="Search recipes" placeholder="Search recipes…" value={search} onChange={e=>setSearch(e.target.value)}/><select aria-label="Dietary preference" value={diet} onChange={e=>setDiet(e.target.value)}><option value="">All diets</option><option>Vegetarian</option><option>Non-vegetarian</option></select></div></div>
          {error?<div className="empty" role="alert">{error}<button className="primary" onClick={()=>setRetry(x=>x+1)}>Retry</button></div>:loading?<div className="empty">Discovering dishes…</div>:recipes.length===0?<div className="empty">No recipes match. Try another mood or search.<button onClick={()=>{setMood('');setSearch('');setDiet('');}}>Clear filters</button></div>:<div className="recipe-grid">{recipes.map(r=><article className="recipe" key={r._id}><button className={'dish-art '+(r.diet==='Non-vegetarian'?'warm':'')} onClick={()=>setSelected(r)} aria-label={'View '+r.name+' recipe'}><span>{r.emoji}</span></button><div className="recipe-body"><div className="meta"><span>{r.cuisine}</span><span>{r.time} min</span></div><h3>{r.name}</h3><p>{r.description}</p><div className="tags"><span>{r.diet}</span>{r.moods.slice(0,2).map(m=><span key={m}>{m}</span>)}</div><div className="card-bottom"><strong>{money(r.price)}</strong><button onClick={()=>setSelected(r)}>Recipe</button><button className="primary" onClick={()=>add(r)}>+ Add</button></div></div></article>)}</div>}
        </section>
      </>}
      {page==='cart'&&<section><h1 className="page-title">Your cart</h1><p className="muted">Review your meal selection. This is a demo, no payment is collected.</p>{!cart.length?<div className="empty">Your cart is empty.<button className="primary" onClick={()=>go('menu')}>Explore menu</button></div>:<div className="cart-layout"><div>{cart.map(i=><article className="cart-item" key={i._id}><span className="cart-emoji">{i.emoji}</span><div><h3>{i.name}</h3><p className="muted">{money(i.price)} each</p></div><div className="qty"><button disabled={orderBusy} onClick={()=>changeQty(i._id,-1)} aria-label={'Remove one '+i.name}>−</button><span>{i.quantity}</span><button disabled={orderBusy||i.quantity>=10} onClick={()=>changeQty(i._id,1)} aria-label={'Add one '+i.name}>+</button></div><strong>{money(i.quantity*i.price)}</strong></article>)}</div><aside className="summary"><h2>Order summary</h2><p>{count} items</p><div className="total"><strong>Total</strong><strong>{money(total)}</strong></div><button className="primary full" disabled={orderBusy} onClick={placeOrder}>{orderBusy?'Placing order…':session?'Place demo order':'Sign in to order'}</button></aside></div>}</section>}
      {page==='orders'&&<section><h1 className="page-title">Order history</h1>{historyBusy?<div className="empty">Loading orders…</div>:orders.length===0?<div className="empty">No orders yet.<button className="primary" onClick={()=>go('menu')}>Explore menu</button></div>:orders.map(o=><article className="order" key={o._id}><div className="section-head"><div><h3>Order #{o._id.slice(-6).toUpperCase()}</h3><p className="muted">{new Date(o.createdAt).toLocaleString('en-IN')}</p></div><span className="status">{o.status}</span></div>{o.items.map(i=><div className="order-line" key={i._id}><span>{i.quantity} × {i.name}</span><span>{money(i.price*i.quantity)}</span></div>)}<div className="total"><strong>Total</strong><strong>{money(o.total)}</strong></div></article>)}</section>}
    </main>
    <footer>MoodBite • Food recommendation & ordering demo</footer>
    {selected&&<Modal title={selected.name} close={()=>setSelected(null)}><div className="detail-emoji">{selected.emoji}</div><p>{selected.description} · {selected.time} min · {money(selected.price)}</p><h3>Ingredients</h3><ul>{selected.ingredients.map(i=><li key={i}>{i}</li>)}</ul><h3>How to prepare</h3><ol>{selected.steps.map(s=><li key={s}>{s}</li>)}</ol><button className="primary full" onClick={()=>{add(selected);setSelected(null);}}>Add to cart</button></Modal>}
    {authMode&&<Auth mode={authMode} setMode={setAuthMode} close={()=>setAuthMode('')} onSuccess={data=>{setSession(data);setAuthMode('');setNotice('Welcome, '+data.user.name+'!');}}/>}
  </>;
}
function Modal({title,close,children}){
  const ref=React.useRef(null);
  useEffect(()=>{ref.current?.showModal();},[]);
  return <dialog ref={ref} onCancel={close} className="modal"><div className="section-head"><h2>{title}</h2><button className="close" onClick={close} aria-label="Close dialog">×</button></div>{children}</dialog>;
}
function Auth({mode,setMode,close,onSuccess}){
  const [name,setName]=useState(''),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  async function submit(e){
    e.preventDefault();setError('');setBusy(true);
    try{onSuccess(await api('/auth/'+mode,{method:'POST',body:mode==='register'?{name,email,password}:{email,password}}));}
    catch(e){setError(e.message);}
    finally{setBusy(false);}
  }
  return <Modal title={mode==='register'?'Create your account':'Welcome back'} close={close}><form className="auth-form" onSubmit={submit}>{mode==='register'&&<label>Name<input value={name} onChange={e=>setName(e.target.value)} required maxLength={80} autoComplete="name"/></label>}<label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="email"/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={mode==='register'?8:1} maxLength={72} autoComplete={mode==='register'?'new-password':'current-password'}/></label>{error&&<p className="error" role="alert">{error}</p>}<button className="primary full" disabled={busy}>{busy?'Please wait…':mode==='register'?'Register':'Sign in'}</button></form><p>{mode==='register'?'Already have an account?':'New to MoodBite?'} <button onClick={()=>{setMode(mode==='register'?'login':'register');setError('');}}>{mode==='register'?'Sign in':'Create account'}</button></p></Modal>;
}
createRoot(document.getElementById('root')).render(<App/>);
