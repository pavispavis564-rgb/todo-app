let isLogin=true;
let currentUser=null;
let tasks=[];

/* Toast */
function showToast(message){
  const toast=document.getElementById("toast");
  toast.innerText=message;
  toast.classList.add("show");
  setTimeout(()=>toast.classList.remove("show"),2500);
}

/* Toggle Login/Register */
function toggleAuth(){
  isLogin=!isLogin;
  document.getElementById("authTitle").innerText=isLogin?"Login":"Register";
  document.querySelector(".auth-box button").innerText=isLogin?"Login":"Register";
  document.querySelector(".switch").innerText=
  isLogin?"Don't have account? Register":"Already have account? Login";
}

/* Handle Login/Register */
function handleAuth(){
  const user=document.getElementById("username").value.trim();
  const pass=document.getElementById("password").value.trim();
  if(!user||!pass) return showToast("Fill all fields!");

  let users=JSON.parse(localStorage.getItem("users"))||[];

  if(isLogin){
    const found=users.find(u=>u.user===user && u.pass===pass);
    if(found){
      currentUser=user;
      localStorage.setItem("currentUser",user);
      showToast("Login Successful!");
      startApp();
    }else showToast("Invalid credentials!");
  }else{
    if(users.find(u=>u.user===user)){
      showToast("User already exists!");
    }else{
      users.push({user,pass});
      localStorage.setItem("users",JSON.stringify(users));
      showToast("Registered Successfully!");
      toggleAuth();
    }
  }
}

/* Start App */
function startApp(){
  document.getElementById("authBox").style.display="none";
  document.getElementById("appContainer").style.display="block";
  loadTasks();
  render();
}

/* Logout */
function logout(){
  localStorage.removeItem("currentUser");
  location.reload();
}

/* Load Tasks per User */
function loadTasks(){
  tasks=JSON.parse(localStorage.getItem("tasks_"+currentUser))||[];
}

function save(){
  localStorage.setItem("tasks_"+currentUser,JSON.stringify(tasks));
}

function addTask(){
  const text=document.getElementById("taskInput").value.trim();
  const due=document.getElementById("dueDate").value;
  const priority=document.getElementById("priority").value;
  if(!text) return showToast("Enter task!");

  tasks.push({text,due,priority,completed:false});
  save();render();
  document.getElementById("taskInput").value="";
  showToast("Task Added!");
}

function render(){
  const list=document.getElementById("taskList");
  list.innerHTML="";
  tasks.forEach((task,index)=>{
    const li=document.createElement("li");
    li.className=task.priority+(task.completed?" completed":"");
    li.innerHTML=`
      <div class="task-content" onclick="toggleComplete(${index})">
        <strong>${task.text}</strong><br>
        <small>${task.due?new Date(task.due).toLocaleString():"No Date"}</small>
      </div>
      <button class="delete" onclick="deleteTask(${index})">Delete</button>
    `;
    list.appendChild(li);
  });
  updateProgress();
  checkAchievements();
  renderCalendar();
}

function deleteTask(i){
  tasks.splice(i,1);save();render();
  showToast("Task Deleted!");
}

function toggleComplete(i){
  tasks[i].completed=!tasks[i].completed;
  save();render();
}

function updateProgress(){
  const total=tasks.length;
  const done=tasks.filter(t=>t.completed).length;
  const percent=total?(done/total)*100:0;
  document.getElementById("progressBar").style.width=percent+"%";
}

function checkAchievements(){
  const done=tasks.filter(t=>t.completed).length;
  let badge="";
  if(done>=1) badge="First Task Completed!";
  if(done>=5) badge="5 Tasks Completed!";
  if(done>=10) badge="Productivity Master!";
  document.getElementById("achievement").innerText=badge;
}

function renderCalendar(){
  let html="<strong>Upcoming Tasks:</strong><br>";
  tasks.filter(t=>!t.completed && t.due)
  .sort((a,b)=>new Date(a.due)-new Date(b.due))
  .forEach(t=>{
    html+=`${new Date(t.due).toLocaleDateString()} - ${t.text.substring(0,40)}...<br>`;
  });
  document.getElementById("calendarView").innerHTML=html;
}

/* Auto Login */
window.onload=function(){
  const savedUser=localStorage.getItem("currentUser");
  if(savedUser){
    currentUser=savedUser;
    startApp();
  }
}