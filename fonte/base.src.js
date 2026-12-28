// Fonte do base.js: login e sincronização. Gerado com esbuild (ver README).
import{initializeApp}from"firebase/app";
import{getAuth,GoogleAuthProvider,signInWithPopup,signOut,onAuthStateChanged,connectAuthEmulator,signInWithCredential}from"firebase/auth";
import{initializeFirestore,persistentLocalCache,persistentMultipleTabManager,doc,collection,setDoc,deleteDoc,onSnapshot,connectFirestoreEmulator}from"firebase/firestore";
export function start(cfg,emu){
 const app=initializeApp(cfg),auth=getAuth(app),fs=initializeFirestore(app,{localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()})});
 if(emu){connectAuthEmulator(auth,"http://127.0.0.1:"+emu.auth,{disableWarnings:true});connectFirestoreEmulator(fs,"127.0.0.1",emu.fs)}
 return{
  onUser:f=>onAuthStateChanged(auth,f),
  login:()=>{const p=new GoogleAuthProvider();p.setCustomParameters({prompt:"select_account"});return signInWithPopup(auth,p)},
  testLogin:(sub)=>signInWithCredential(auth,GoogleAuthProvider.credential(JSON.stringify({sub,email:sub+"@exemplo.test",email_verified:true}))),
  logout:()=>signOut(auth),
  set:(p,v)=>setDoc(doc(fs,p),v),del:p=>deleteDoc(doc(fs,p)),
  watch:(p,ok,bad)=>onSnapshot(collection(fs,p),{includeMetadataChanges:true},ok,bad)}
}
