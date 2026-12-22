const BASE=import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export async function api(path,{token,method='GET',body,signal}={}){
  const res=await fetch(BASE+path,{method,signal,headers:{...(body?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{})});
  const data=await res.json();
  if(!res.ok){const error=new Error(data.message||'Request failed.');error.status=res.status;throw error;}
  return data;
}
