const STORAGE_KEY="civicconnect_complaints_v1";
const readComplaints=()=>{try{const value=JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]");return Array.isArray(value)?value:[]}catch{return[]}};
let complaints=readComplaints(),adminMode=false;
const save=()=>{try{localStorage.setItem(STORAGE_KEY,JSON.stringify(complaints));return true}catch{return false}};
const makeRef=()=> "CIV-"+Math.floor(100000+Math.random()*900000);
const safe=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const dateText=value=>{const date=new Date(value);return Number.isNaN(date.getTime())?"—":date.toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})};
const counts=()=>({total:complaints.length,pending:complaints.filter(c=>c.status==="Pending").length,progress:complaints.filter(c=>c.status==="In Progress").length,resolved:complaints.filter(c=>c.status==="Resolved").length});
function updateStats(){const c=counts();[["heroTotal",c.total],["heroResolved",c.resolved],["heroPending",c.pending+c.progress],["statTotal",c.total],["statPending",c.pending],["statProgress",c.progress],["statResolved",c.resolved]].forEach(([id,value])=>{const el=document.getElementById(id);if(el)el.textContent=value})}
function renderReports(){
 const q=document.getElementById("searchReports").value.trim().toLowerCase(),filter=document.getElementById("statusFilter").value;
 const rows=complaints.filter(c=>(filter==="All"||c.status===filter)&&[c.ref,c.category,c.location].join(" ").toLowerCase().includes(q));
 const body=document.getElementById("reportsBody");
 if(!rows.length){body.innerHTML='<tr><td colspan="6" class="empty">No matching reports found. Try another search or submit a new report.</td></tr>';return}
 body.innerHTML=rows.slice().reverse().map(c=>{
  const statusClass=c.status.toLowerCase().replace(" ","-"),priorityClass="priority-"+c.priority.toLowerCase();
  const statusCell=adminMode?'<select class="status-select" data-ref="'+safe(c.ref)+'" aria-label="Update status for '+safe(c.ref)+'">'+["Pending","In Progress","Resolved"].map(s=>'<option '+(s===c.status?"selected":"")+'>'+s+'</option>').join("")+'</select>':'<span class="status '+statusClass+'">'+safe(c.status)+'</span>';
  return '<tr><td>'+safe(c.ref)+'</td><td>'+safe(c.category)+'</td><td>'+safe(c.location)+'</td><td class="'+priorityClass+'">'+safe(c.priority)+'</td><td>'+statusCell+'</td><td>'+dateText(c.createdAt)+'</td></tr>';
 }).join("");
}
function refresh(){updateStats();renderReports()}
document.getElementById("complaintForm").addEventListener("submit",event=>{
 event.preventDefault();
 const form=event.currentTarget;
 if(!form.reportValidity())return;
 const data=new FormData(form);
 const c={ref:makeRef(),name:String(data.get("name")).trim(),email:String(data.get("email")).trim(),category:data.get("category"),priority:data.get("priority"),location:String(data.get("location")).trim(),description:String(data.get("description")).trim(),status:"Pending",createdAt:new Date().toISOString()};
 complaints.push(c);
 if(!save()){complaints.pop();alert("This browser could not save the report. Please check available local storage and try again.");return}
 refresh();form.reset();
 const box=document.getElementById("successBox");box.hidden=false;
 box.innerHTML="<strong>Your demo report has been recorded.</strong><br>Reference number: <strong>"+safe(c.ref)+"</strong><br>Save this number to track the report in this browser.";
 document.getElementById("trackingId").value=c.ref;
 document.getElementById("trackingResult").textContent="Status: Pending · Submitted "+dateText(c.createdAt);
 box.scrollIntoView({behavior:"smooth",block:"nearest"});
});
document.getElementById("trackForm").addEventListener("submit",event=>{
 event.preventDefault();
 const ref=document.getElementById("trackingId").value.trim().toUpperCase(),c=complaints.find(x=>x.ref.toUpperCase()===ref),out=document.getElementById("trackingResult");
 if(!c){out.textContent="No report found for that reference number in this browser.";return}
 out.innerHTML='<strong>'+safe(c.ref)+'</strong> · <span class="status '+c.status.toLowerCase().replace(" ","-")+'">'+safe(c.status)+'</span><br>'+safe(c.category)+' · '+safe(c.location)+'<br>Submitted '+dateText(c.createdAt);
});
document.getElementById("searchReports").addEventListener("input",renderReports);
document.getElementById("statusFilter").addEventListener("change",renderReports);
document.getElementById("adminModeBtn").addEventListener("click",()=>{
 adminMode=!adminMode;
 document.getElementById("adminModeBtn").textContent=adminMode?"Exit demo admin view":"Enable demo admin view ↗";
 document.getElementById("adminHint").textContent=adminMode?"Demo mode is enabled. Status changes are saved only in this browser; this is not secure administrator authentication.":"Public view · Report status is shown for demonstration purposes.";
 renderReports();
});
document.getElementById("reportsBody").addEventListener("change",event=>{
 if(!adminMode||!event.target.matches(".status-select"))return;
 const c=complaints.find(x=>x.ref===event.target.dataset.ref);if(!c)return;
 const previous=c.status;c.status=event.target.value;
 if(!save()){c.status=previous;alert("Could not save the status update in this browser.");}
 refresh();
});
const menuToggle=document.getElementById("menuToggle"),mainNav=document.getElementById("mainNav");
menuToggle.addEventListener("click",()=>{const open=mainNav.classList.toggle("open");menuToggle.setAttribute("aria-expanded",String(open));menuToggle.setAttribute("aria-label",open?"Close navigation":"Open navigation")});
mainNav.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>{mainNav.classList.remove("open");menuToggle.setAttribute("aria-expanded","false");menuToggle.setAttribute("aria-label","Open navigation")}));
refresh();
