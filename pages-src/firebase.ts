import {initializeApp} from 'firebase/app';
import {getAuth,signInAnonymously,GoogleAuthProvider,signInWithPopup,signOut,getIdTokenResult} from 'firebase/auth';
import {initializeFirestore,getDocFromServer,collection,getDocsFromServer,query,orderBy,limit,doc,setDoc,deleteDoc,serverTimestamp} from 'firebase/firestore';
let connection: ReturnType<typeof connect>|undefined;
async function connect(){
 const response=await fetch(import.meta.env.BASE_URL+'firebase-config.json');
 if(!response.ok)throw Error('جارٍ تجهيز خدمة التقييمات. حاول لاحقًا.');
 const config=await response.json();
 const app=initializeApp(config);return {auth:getAuth(app),db:initializeFirestore(app,{experimentalForceLongPolling:true}),adminLoginEnabled:config.adminLoginEnabled===true};
}
async function client(){if(!connection)connection=connect().catch(e=>{connection=undefined;throw e});return connection;}
export async function listReviews(){const {db}=await client();const snapshot=await getDocsFromServer(query(collection(db,'reviews'),orderBy('createdAt','desc'),limit(100)));return snapshot.docs.map(d=>{const v=d.data();return {id:d.id,name:v.name as string,body:v.body as string,rating:v.rating as number,createdAt:v.createdAt?.toMillis()??Date.now()}});}
export async function addReview(name:string,body:string,rating:number){const {auth,db}=await client();await auth.authStateReady();const user=auth.currentUser??(await signInAnonymously(auth)).user;const ref=doc(db,'reviews',user.uid);const previous=await getDocFromServer(ref);if(previous.exists()){const v=previous.data();if(v.name===name.trim()&&v.body===body.trim()&&v.rating===rating)return;throw {code:'permission-denied'};}await setDoc(ref,{name:name.trim(),body:body.trim(),rating,createdAt:serverTimestamp()});}
export async function deleteReview(id:string){const {db}=await client();await deleteDoc(doc(db,'reviews',id));}
export async function loginAdmin(){const {auth,adminLoginEnabled}=await client();if(!adminLoginEnabled)throw Error('دخول الإدارة هيتفعّل بعد إضافة حساب ماير.');const {user}=await signInWithPopup(auth,new GoogleAuthProvider());const token=await getIdTokenResult(user,true);if(token.claims.admin!==true){await signOut(auth);throw Error('الحساب ده مش مفعّل لإدارة العيادة.');}return true;}
export async function isAdmin(){const {auth}=await client();await auth.authStateReady();return auth.currentUser?(await getIdTokenResult(auth.currentUser)).claims.admin===true:false;}
export async function logoutAdmin(){const {auth}=await client();await signOut(auth);}
export function reviewError(e:unknown){const code=(e as {code?:string})?.code;if(code==='permission-denied')return 'تعذر تنفيذ الطلب. مسموح بتقييم واحد لكل زائر، والحذف متاح للإدارة فقط.';if(code==='auth/configuration-not-found'||code==='auth/operation-not-allowed')return 'خدمة التقييمات قيد التفعيل. حاول لاحقًا.';if(code==='auth/popup-closed-by-user')return 'تم إغلاق تسجيل الدخول.';return 'تعذر الاتصال بخدمة التقييمات. حاول مرة أخرى.';}
